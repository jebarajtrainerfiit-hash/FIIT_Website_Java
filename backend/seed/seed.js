import dotenv from "dotenv";
dotenv.config();

import { connectDatabase, disconnectDatabase } from "../config/db.js";
import User from "../models/User.js";
import Job from "../models/Job.js";
import Course from "../models/Course.js";
import CareerService from "../models/CareerService.js";
import WebsiteSettings from "../models/WebsiteSettings.js";
import { jobs } from "../../src/data/jobs.js";
import { courses } from "../../src/data/courses.js";
import { services } from "../../src/data/services.js";

function slugify(value) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

async function seed() {
  const mongoUri = process.env.MONGODB_STANDARD_URI || process.env.MONGODB_URI || process.env.MONGO_URI;
  await connectDatabase(mongoUri);

  await Promise.all([
    Job.deleteMany({}),
    Course.deleteMany({}),
    CareerService.deleteMany({}),
    WebsiteSettings.deleteMany({}),
  ]);

  await User.updateMany({ role: { $in: ["super_admin", "job_seeker", "recruiter"] } }, [
    { $set: { role: { $cond: [{ $eq: ["$role", "super_admin"] }, "admin", "student"] } } },
  ]);

  const adminEmail = (process.env.SEED_ADMIN_EMAIL || "admin@fiitjobs.com").toLowerCase();
  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = await User.create({
      fullName: process.env.SEED_ADMIN_NAME || "FIIT Admin",
      email: adminEmail,
      password: process.env.SEED_ADMIN_PASSWORD || "ChangeMe123!",
      role: "admin",
      isActive: true,
    });
  } else if (admin.role !== "admin") {
    admin.role = "admin";
    await admin.save();
  }

  await Job.insertMany(jobs.map((job) => ({
    title: job.title,
    companyName: job.company,
    description: job.description,
    responsibilities: job.responsibilities,
    qualifications: job.qualifications,
    skills: job.skills,
    benefits: job.benefits,
    category: job.category,
    location: job.location,
    experienceLevel: job.experienceLevel,
    employmentType: job.type,
    salary: job.salary,
    aboutCompany: job.about,
    featured: job.id <= 6,
    status: "published",
  })));

  await Course.insertMany(courses.map((course) => ({
    title: course.title,
    slug: slugify(course.title),
    description: course.description,
    icon: course.icon,
    category: "Career Development",
    level: course.level,
    duration: course.duration,
    mode: course.mode,
    featured: course.id <= 3,
    status: "published",
  })));

  await CareerService.insertMany(services.map((service) => ({
    title: service.title,
    slug: service.id,
    shortDescription: service.short,
    description: service.overview,
    icon: service.icon,
    category: "Career Support",
    benefits: service.benefits,
    features: service.features,
    process: service.steps,
    status: "published",
  })));

  await WebsiteSettings.create({
    singleton: true,
    hero: {
      title: "Find the job that moves your career forward",
      subtitle: "Search thousands of openings, improve your resume and learn new skills - all in one place.",
      badge: "Trusted by job seekers and employers",
    },
    statistics: [
      { number: "12,000+", label: "Active jobs" },
      { number: "1,800+", label: "Hiring companies" },
      { number: "50,000+", label: "Careers started" },
      { number: "4.8 / 5", label: "Learner rating" },
    ],
    contact: {
      address: "1st Floor, No.6/352, Dhanalakshmi Nagar, Avadi, Tamil Nadu 600072.",
      phone: "+91 7200037575",
      email: "info@fiitjobs.com",
      workingHours: "Sunday to Saturday, 9:00 AM - 9:00 PM",
    },
  });

  console.log("Database seeded successfully.");
  console.log(`Seed admin: ${adminEmail}`);
  await disconnectDatabase();
}

seed().catch(async (error) => {
  console.error("Seed failed:", error.message);
  await disconnectDatabase();
  process.exit(1);
});
