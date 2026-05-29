require('dotenv').config();
const connectDB = require('../config/db');
const User = require('../models/User');
const ClassModel = require('../models/Class');

(async () => {
  try {
    await connectDB();

    // Create teacher
    const teacherEmail = 'teacher@example.com';
    let teacher = await User.findOne({ email: teacherEmail });
    if (!teacher) {
      teacher = await User.create({ name: 'Demo Teacher', email: teacherEmail, password: 'password123', role: 'TEACHER' });
      console.log('Created teacher:', teacherEmail);
    }

    // Create some students
    const students = [
      { name: 'Alice Student', email: 'alice@example.com' },
      { name: 'Bob Student', email: 'bob@example.com' },
      { name: 'Charlie Student', email: 'charlie@example.com' },
    ];

    for (const s of students) {
      const found = await User.findOne({ email: s.email });
      if (!found) {
        await User.create({ name: s.name, email: s.email, password: 'password123', role: 'STUDENT' });
        console.log('Created student:', s.email);
      }
    }

    // create a class
    const className = 'Demo 101';
    let demoClass = await ClassModel.findOne({ className, teacherId: teacher._id });
    if (!demoClass) {
      demoClass = await ClassModel.create({ className, subjectCode: 'DEM101', teacherId: teacher._id });
      console.log('Created demo class');
    }

    console.log('Seeding complete. Login as teacher@example.com / password123');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
})();
