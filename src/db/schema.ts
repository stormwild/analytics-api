import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'

export const teachers = sqliteTable('teachers', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  schoolId: integer('school_id').notNull(),
})

export const students = sqliteTable('students', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  classId: integer('class_id').notNull(),
  teacherId: integer('teacher_id')
    .notNull()
    .references(() => teachers.id),
})

export const submissions = sqliteTable('submissions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  studentId: integer('student_id')
    .notNull()
    .references(() => students.id),
  subject: text('subject').notNull(),
  score: integer('score').notNull(),
  submissionDate: text('submission_date').notNull(),
})
