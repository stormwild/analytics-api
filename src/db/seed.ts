import { db } from './index.js'
import { students, submissions, teachers } from './schema.js'

function seed() {
  console.log('Seeding database...')

  try {
    // Clear existing data
    db.delete(submissions).run()
    db.delete(students).run()
    db.delete(teachers).run()

    // Insert Teachers
    db.insert(teachers)
      .values([
        { name: 'Mr. Smith', schoolId: 1 },
        { name: 'Ms. Johnson', schoolId: 1 },
        { name: 'Mrs. Davis', schoolId: 2 },
      ])
      .run()

    // Fetch Teachers
    const allTeachers = db.select().from(teachers).all()
    console.log('Inserted Teachers:', JSON.stringify(allTeachers, null, 2))

    if (allTeachers.length === 0) {
      throw new Error('No teachers inserted!')
    }

    // Insert Students
    db.insert(students)
      .values([
        { name: 'Alice', classId: 101, teacherId: allTeachers[0].id },
        { name: 'Bob', classId: 101, teacherId: allTeachers[0].id },
        { name: 'Charlie', classId: 102, teacherId: allTeachers[1].id },
        { name: 'David', classId: 102, teacherId: allTeachers[1].id },
        { name: 'Eve', classId: 201, teacherId: allTeachers[2].id },
      ])
      .run()

    // Fetch Students
    const allStudents = db.select().from(students).all()
    console.log('Inserted Students:', JSON.stringify(allStudents, null, 2))

    // Insert Submissions
    db.insert(submissions)
      .values([
        // Alice (Mr. Smith)
        {
          studentId: allStudents[0].id,
          subject: 'Math',
          score: 90,
          submissionDate: '2024-01-15',
        },
        {
          studentId: allStudents[0].id,
          subject: 'Science',
          score: 85,
          submissionDate: '2024-01-16',
        },
        // Bob (Mr. Smith)
        {
          studentId: allStudents[1].id,
          subject: 'Math',
          score: 70,
          submissionDate: '2024-01-15',
        },
        {
          studentId: allStudents[1].id,
          subject: 'Science',
          score: 80,
          submissionDate: '2024-01-16',
        },
        // Charlie (Ms. Johnson)
        {
          studentId: allStudents[2].id,
          subject: 'Math',
          score: 95,
          submissionDate: '2024-01-15',
        },
        // David (Ms. Johnson)
        {
          studentId: allStudents[3].id,
          subject: 'Math',
          score: 88,
          submissionDate: '2024-01-15',
        },
        // Eve (Mrs. Davis)
        {
          studentId: allStudents[4].id,
          subject: 'History',
          score: 92,
          submissionDate: '2024-01-20',
        },
      ])
      .run()

    console.log('Seeding complete!')
  } catch (err) {
    console.error('Seeding failed:', err)
    process.exit(1)
  }
}

seed()
