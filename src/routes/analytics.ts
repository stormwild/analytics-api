import { and, avg, count, eq, gte, lte } from 'drizzle-orm'
import { FastifyInstance } from 'fastify'
import { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { db } from '../db/index.js'
import { students, submissions, teachers } from '../db/schema.js'

export default async function analytics (fastify: FastifyInstance) {
  fastify.withTypeProvider<ZodTypeProvider>().get(
    '/analytics',
    {
      schema: {
        querystring: z.object({
          startDate: z.string().optional().describe('Filter by start date (YYYY-MM-DD)'),
          endDate: z.string().optional().describe('Filter by end date (YYYY-MM-DD)'),
          subject: z.string().optional().describe('Filter by subject'),
        }),
        response: {
          200: z.object({
            data: z.array(
              z.object({
                teacherName: z.string(),
                subject: z.string(),
                averageScore: z.number().nullable(), // avg can be null if no records
                totalSubmissions: z.number(),
              }),
            ),
          }),
        },
      },
    },
    async (request, reply) => {
      const { startDate, endDate, subject } = request.query

      try {
        const filters = []

        if (startDate) {
          filters.push(gte(submissions.submissionDate, startDate))
        }
        if (endDate) {
          filters.push(lte(submissions.submissionDate, endDate))
        }
        if (subject) {
          filters.push(eq(submissions.subject, subject))
        }

        const results = db
          .select({
            teacherName: teachers.name,
            subject: submissions.subject,
            averageScore: avg(submissions.score),
            totalSubmissions: count(submissions.id),
          })
          .from(submissions)
          .innerJoin(students, eq(submissions.studentId, students.id))
          .innerJoin(teachers, eq(students.teacherId, teachers.id))
          .where(and(...filters))
          .groupBy(teachers.name, submissions.subject)
          .all()

        // Drizzle/SQLite avg might return a string or number depending on driver,
        // but better-sqlite3 usually returns numbers.
        // We map to ensure type safety if needed, but let's trust the driver first.
        // However, we need to handle the case where averageScore comes back as a string from some drivers.
        // For better-sqlite3 it is usually a number.

        const formattedResults = results.map(r => ({
            ...r,
            averageScore: Number(r.averageScore) || 0
        }))

        return { data: formattedResults }
      } catch (err) {
        request.log.error(err)
        return reply.internalServerError('An error occurred while fetching analytics data')
      }
    },
  )
}
