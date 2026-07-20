const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, default: 'student' },
  isVerified: { type: Boolean, default: false },
  verificationToken: { type: String },
  resetToken: { type: String },
  resetTokenExpiresAt: { type: Date },
  createdAt: { type: Date, default: Date.now }
});

const lessonProgressSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  lessonId: { type: String, required: true },
  completed: { type: Boolean, default: false },
  updatedAt: { type: Date, default: Date.now }
});

const quizResultSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  quizId: { type: String, required: true },
  score: { type: Number, required: true },
  total: { type: Number, required: true },
  submittedAt: { type: Date, default: Date.now }
});

const courseSchema = new mongoose.Schema({
  slug: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  tagline: { type: String },
  difficulty: { type: String, default: 'Beginner' },
  lessons: { type: Array, default: [] },
  quizId: { type: String }
});

const User = mongoose.model('User', userSchema);
const LessonProgress = mongoose.model('LessonProgress', lessonProgressSchema);
const QuizResult = mongoose.model('QuizResult', quizResultSchema);
const Course = mongoose.model('Course', courseSchema);

module.exports = { User, LessonProgress, QuizResult, Course };
