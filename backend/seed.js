import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import User from "./models/user.js";
import Teacher from "./models/teachers.js";
import Student from "./models/student.js";
import Class from "./models/class.js";
import connectDB from "./config/db.js";

dotenv.config();
await connectDB();

async function seedData() {
  console.log("🧹 Cleaning old data...");
  await Promise.all([
    User.deleteMany({}),
    Teacher.deleteMany({}),
    Student.deleteMany({}),
    Class.deleteMany({}),
  ]);

  // const hash = await bcrypt.hash("123456", 10);

  // --------------------------
  // SUBJECTS + CLASS NAMES
  // --------------------------
  const SUBJECTS = [
    "Mathematics",
    "Science",
    "English",
    "History",
    "Geography",
    "Computer Science",
    "Hindi",
    "Biology",
    "Chemistry",
    "Physics",
  ];

  const CLASS_NAMES = [
    "6A", "6B", "7A", "7B", "8A", "8B", "9A", "9B", "10A", "10B"
  ];

  // --------------------------
  // Helper functions
  // --------------------------
  const randomSubjects = (n) => {
    const shuffled = [...SUBJECTS].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, n);
  };

  const randomEmail = (name) => 
    `${name.toLowerCase().replace(/\s/g, "")}@school.com`;

  const randomName = () => {
    const first = [
      "Anita","Ramesh","Priya","Vikram","Suresh","Kavya","Neha","Rajesh",
      "Manoj","Divya","Arjun","Rohit","Deepa","Vivek","Nisha","Amit",
      "Pooja","Sanjay","Kiran","Mohan",
    ];
    const last = [
      "Patel","Sharma","Verma","Nair","Reddy","Gupta","Singh","Mehta",
      "Kumar","Joshi",
    ];
    const fn = first[Math.floor(Math.random() * first.length)];
    const ln = last[Math.floor(Math.random() * last.length)];
    return `${fn} ${ln}`;
  };

  // --------------------------
  // 1️⃣ ADMIN SEED
  // --------------------------
  const adminUser = await User.create({
    email: "admin@school.com",
    password: '123456',
    role: "admin",
  });
  console.log(`👑 Admin created: ${adminUser.email} / 123456`);

  // --------------------------
  // 2️⃣ TEACHERS
  // --------------------------
  const teachers = [];
  for (let i = 0; i < 15; i++) {
    const name = randomName();
    const subjects = randomSubjects(2);
    const teacherUser = await User.create({
      email: randomEmail(name),
      password: "123456",
      role: "teacher",
    });

    const teacherProfile = await Teacher.create({
      userId: teacherUser._id,
      name,
      email: teacherUser.email,
      subjects,
    });

    teachers.push({ user: teacherUser, profile: teacherProfile });
  }
  console.log(`👩‍🏫 Seeded ${teachers.length} teachers`);

  // --------------------------
  // 3️⃣ CLASSES
  // --------------------------
  const classes = [];
  for (const name of CLASS_NAMES) {
    const randomTeacher = teachers[Math.floor(Math.random() * teachers.length)];
    const subjects = Array.isArray(randomTeacher.profile.subjects)
      ? randomTeacher.profile.subjects
      : ["General"];

    const classObj = await Class.create({
      name,
      section: name.slice(-1),
      teacherId: randomTeacher.profile._id,
      subjects: subjects.map((s) => ({
        name: s,
        code: s.slice(0, 3).toUpperCase() + name,
      })),
      students: [],
    });

    // Link class to teacher
    await Teacher.findByIdAndUpdate(randomTeacher.profile._id, {
      classAssigned: classObj._id,
    });

    classes.push(classObj);
  }
  console.log(`🏫 Created ${classes.length} classes`);

  // --------------------------
  // 4️⃣ STUDENTS
  // --------------------------
  const students = [];
  for (let i = 0; i < 45; i++) {
    const name = randomName();
    const classObj = classes[Math.floor(Math.random() * classes.length)];

    const studentUser = await User.create({
      email: randomEmail(name + i),
      password: '123456',
      role: "student",
    });

    const studentProfile = await Student.create({
      userId: studentUser._id,
      name,
      rollNo: i + 1,
      email: studentUser.email,
      classId: classObj._id,
    });

    classObj.students.push(studentProfile._id);
    await classObj.save();
    students.push(studentProfile);
  }

  console.log(`🎓 Seeded ${students.length} students`);

  // --------------------------
  // FINAL LOGS
  // --------------------------
  console.log("✅ Seeding complete!");
  console.log("📊 Summary:");
  console.log(`   Admin: ${adminUser.email}`);
  console.log(`   Teachers: ${teachers.length}`);
  console.log(`   Students: ${students.length}`);
  console.log(`   Classes: ${classes.length}`);

  process.exit(0);
}

seedData();
