require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { sendMail } = require('./mail');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');
const DATA_FILE = path.join(__dirname, 'server', 'data.json');

const courseCatalog = [
  {
    id: 'web-foundations',
    title: 'Web Foundations',
    tagline: 'Create websites from scratch',
    difficulty: 'Beginner',
    lessons: [
      {
        id: 'html-basics',
        title: 'HTML Basics',
        duration: '12 min',
        objectives: ['Understand tags', 'Create headings and paragraphs', 'Structure a page'],
        content: '<p>HTML gives your page structure. Use headings, paragraphs, lists, and links to guide readers.</p>',
        codeChallenge: '<h1>Hello World</h1><p>I am ready to code.</p>'
      },
      {
        id: 'css-style',
        title: 'CSS Styling',
        duration: '15 min',
        objectives: ['Style text', 'Change colors', 'Add spacing'],
        content: '<p>CSS lets you make your pages bright, clear, and exciting to explore.</p>',
        codeChallenge: '<div class="card">Be bold and creative</div>'
      },
      {
        id: 'javascript-logic',
        title: 'JavaScript Logic',
        duration: '18 min',
        objectives: ['Use variables', 'Respond to clicks', 'Update text'],
        content: '<p>JavaScript makes websites interactive and responsive to user actions.</p>',
        codeChallenge: 'const greeting = "Hello"; document.write(greeting);'
      }
    ],
    quizId: 'web-quiz'
  },
  {
    id: 'ai-for-kids',
    title: 'AI for Kids',
    tagline: 'Explore intelligent tools safely',
    difficulty: 'Intermediate',
    lessons: [
      {
        id: 'ai-ethics',
        title: 'AI Ethics',
        duration: '10 min',
        objectives: ['Discuss fairness', 'Recognize bias', 'Ask good questions'],
        content: '<p>Young creators should learn how AI works and how to use it responsibly.</p>',
        codeChallenge: 'Think about what makes AI helpful and fair.'
      }
    ],
    quizId: 'ai-quiz'
  }
];

const quizzes = [
  {
    id: 'web-quiz',
    title: 'Web Foundations Quiz',
    questions: [
      { prompt: 'Which language structures the content of a webpage?', choices: ['HTML', 'CSS', 'JavaScript'], answer: 'HTML' },
      { prompt: 'Which style would change text color?', choices: ['color: blue;', 'display: block;', 'onclick()'], answer: 'color: blue;' },
      { prompt: 'Which language adds interactivity?', choices: ['HTML', 'CSS', 'JavaScript'], answer: 'JavaScript' }
    ]
  },
  {
    id: 'ai-quiz',
    title: 'AI for Kids Quiz',
    questions: [
      { prompt: 'What should you check when using AI?', choices: ['Accuracy and fairness', 'Only the logo', 'Whether it is loud'], answer: 'Accuracy and fairness' },
      { prompt: 'Why ask questions carefully?', choices: ['To get better answers', 'To make it slower', 'To avoid learning'], answer: 'To get better answers' }
    ]
  }
];

function ensureDataFile() {
  if (!fs.existsSync(DATA_FILE)) {
    const initialData = {
      users: [],
      progress: [],
      quizResults: [],
      courses: []
    };
    fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(initialData, null, 2));
  }
}

function readData() {
  ensureDataFile();
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

function createToken(payload, expiresIn) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn });
}

function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

function setAuthCookies(res, accessToken, refreshToken) {
  res.cookie('accessToken', accessToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 15 * 60 * 1000
  });
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
}

function clearAuthCookies(res) {
  res.clearCookie('accessToken');
  res.clearCookie('refreshToken');
}

function authenticate(req, res, next) {
  const token = req.cookies?.accessToken || req.headers.authorization?.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  try {
    req.user = verifyToken(token);
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false
});

app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use(express.static(__dirname));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'pelican-kids-code' });
});

app.post('/api/auth/register', authLimiter, [
  body('firstName').trim().isLength({ min: 1 }),
  body('lastName').trim().isLength({ min: 1 }),
  body('email').isEmail(),
  body('password').isLength({ min: 8 }),
  body('confirmPassword').custom((value, { req }) => value === req.body.password)
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { firstName, lastName, email, password } = req.body;
  const data = readData();

  if (data.users.some((user) => user.email.toLowerCase() === email.toLowerCase())) {
    return res.status(409).json({ error: 'Email already registered' });
  }

  const hash = bcrypt.hashSync(password, 12);
  const verificationToken = crypto.randomBytes(20).toString('hex');
  const user = {
    id: `user_${Date.now()}`,
    firstName,
    lastName,
    email: email.toLowerCase(),
    passwordHash: hash,
    role: 'student',
    isVerified: process.env.NODE_ENV !== 'production',
    verificationToken,
    createdAt: new Date().toISOString()
  };

  data.users.push(user);
  writeData(data);

  await sendMail({
    to: user.email,
    subject: 'Verify your Pelican Kids Code account',
    html: `<p>Hi ${user.firstName},</p><p>Verify your account by visiting <a href="http://localhost:3000/api/auth/verify/${verificationToken}">this link</a>.</p>`
  });

  const accessToken = createToken({ id: user.id, email: user.email, role: user.role }, '15m');
  const refreshToken = createToken({ id: user.id }, '7d');
  setAuthCookies(res, accessToken, refreshToken);

  res.status(201).json({
    message: 'Account created successfully',
    user: { id: user.id, firstName: user.firstName, lastName: user.lastName, email: user.email, role: user.role }
  });
});

app.get('/api/auth/verify/:token', (req, res) => {
  const data = readData();
  const user = data.users.find((entry) => entry.verificationToken === req.params.token);
  if (!user) {
    return res.status(400).send('Invalid verification token');
  }

  user.isVerified = true;
  user.verificationToken = undefined;
  writeData(data);
  res.send('Email verified successfully. You can now sign in.');
});

app.post('/api/auth/login', authLimiter, [
  body('email').isEmail(),
  body('password').isLength({ min: 8 })
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { email, password } = req.body;
  const data = readData();
  const user = data.users.find((entry) => entry.email.toLowerCase() === email.toLowerCase());

  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  if (!user.isVerified && process.env.NODE_ENV === 'production') {
    return res.status(403).json({ error: 'Please verify your email first' });
  }

  const accessToken = createToken({ id: user.id, email: user.email, role: user.role }, '15m');
  const refreshToken = createToken({ id: user.id }, '7d');
  setAuthCookies(res, accessToken, refreshToken);

  res.json({
    message: 'Signed in successfully',
    user: { id: user.id, firstName: user.firstName, lastName: user.lastName, email: user.email, role: user.role }
  });
});

app.post('/api/auth/logout', (req, res) => {
  clearAuthCookies(res);
  res.json({ message: 'Signed out successfully' });
});

app.post('/api/auth/forgot-password', authLimiter, [body('email').isEmail()], async (req, res) => {
  const data = readData();
  const user = data.users.find((entry) => entry.email.toLowerCase() === req.body.email.toLowerCase());
  if (!user) {
    return res.json({ message: 'If an account exists, a reset link has been sent.' });
  }

  const resetToken = crypto.randomBytes(20).toString('hex');
  user.resetToken = resetToken;
  user.resetTokenExpiresAt = Date.now() + 3600000;
  writeData(data);

  await sendMail({
    to: user.email,
    subject: 'Reset your Pelican Kids Code password',
    html: `<p>Hi ${user.firstName},</p><p>Reset your password <a href="http://localhost:3000/reset-password?token=${resetToken}">here</a>.</p>`
  });

  res.json({ message: 'If an account exists, a reset link has been sent.' });
});

app.post('/api/auth/reset-password', [body('token').notEmpty(), body('password').isLength({ min: 8 })], (req, res) => {
  const data = readData();
  const user = data.users.find((entry) => entry.resetToken === req.body.token && entry.resetTokenExpiresAt > Date.now());
  if (!user) {
    return res.status(400).json({ error: 'Invalid or expired reset token' });
  }

  user.passwordHash = bcrypt.hashSync(req.body.password, 12);
  user.resetToken = undefined;
  user.resetTokenExpiresAt = undefined;
  writeData(data);
  res.json({ message: 'Password reset successfully' });
});

app.post('/api/auth/refresh', (req, res) => {
  const refreshToken = req.cookies?.refreshToken;
  if (!refreshToken) {
    return res.status(401).json({ error: 'Refresh token missing' });
  }

  try {
    const payload = verifyToken(refreshToken);
    const data = readData();
    const user = data.users.find((entry) => entry.id === payload.id);
    if (!user) {
      return res.status(401).json({ error: 'Unknown user' });
    }

    const accessToken = createToken({ id: user.id, email: user.email, role: user.role }, '15m');
    setAuthCookies(res, accessToken, refreshToken);
    res.json({ message: 'Token refreshed' });
  } catch (error) {
    return res.status(401).json({ error: 'Invalid refresh token' });
  }
});

app.get('/api/auth/me', authenticate, (req, res) => {
  const data = readData();
  const user = data.users.find((entry) => entry.id === req.user.id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  res.json({ user: { id: user.id, firstName: user.firstName, lastName: user.lastName, email: user.email, role: user.role } });
});

app.get('/api/courses', authenticate, (req, res) => {
  res.json({ courses: courseCatalog });
});

app.get('/api/lessons/:lessonId', authenticate, (req, res) => {
  const lesson = courseCatalog.flatMap((course) => course.lessons.map((entry) => ({ ...entry, courseId: course.id, courseTitle: course.title }))).find((entry) => entry.id === req.params.lessonId);
  if (!lesson) {
    return res.status(404).json({ error: 'Lesson not found' });
  }
  res.json({ lesson });
});

app.post('/api/lessons/:lessonId/progress', authenticate, (req, res) => {
  const data = readData();
  const entry = data.progress.find((item) => item.userId === req.user.id && item.lessonId === req.params.lessonId);
  if (entry) {
    entry.completed = Boolean(req.body.completed);
    entry.updatedAt = new Date().toISOString();
  } else {
    data.progress.push({ userId: req.user.id, lessonId: req.params.lessonId, completed: Boolean(req.body.completed), createdAt: new Date().toISOString() });
  }
  writeData(data);
  res.json({ message: 'Progress updated' });
});

app.get('/api/quizzes/:quizId', authenticate, (req, res) => {
  const quiz = quizzes.find((entry) => entry.id === req.params.quizId);
  if (!quiz) {
    return res.status(404).json({ error: 'Quiz not found' });
  }
  res.json({ quiz });
});

app.post('/api/quizzes/:quizId/submit', authenticate, (req, res) => {
  const quiz = quizzes.find((entry) => entry.id === req.params.quizId);
  if (!quiz) {
    return res.status(404).json({ error: 'Quiz not found' });
  }

  const answers = req.body.answers || [];
  let score = 0;
  quiz.questions.forEach((question, index) => {
    if (answers[index] === question.answer) score += 1;
  });

  const data = readData();
  data.quizResults.push({
    userId: req.user.id,
    quizId: req.params.quizId,
    score,
    total: quiz.questions.length,
    submittedAt: new Date().toISOString()
  });
  writeData(data);

  res.json({ message: 'Quiz submitted', score, total: quiz.questions.length, passed: score >= Math.ceil(quiz.questions.length / 2) });
});

app.get('/api/dashboard', authenticate, (req, res) => {
  const data = readData();
  const completedLessons = data.progress.filter((entry) => entry.userId === req.user.id && entry.completed).length;
  const quizResults = data.quizResults.filter((entry) => entry.userId === req.user.id);
  const bestScore = quizResults.reduce((best, result) => Math.max(best, result.score), 0);
  const xp = completedLessons * 85 + bestScore * 20;
  const streak = Math.min(7, completedLessons);

  res.json({
    dashboard: {
      welcome: 'Your learning journey continues',
      completedLessons,
      streak,
      xp,
      badges: completedLessons > 0 ? ['First Steps', 'Explorer'] : ['Welcome'],
      quizResults
    }
  });
});

app.post('/api/admin/courses', authenticate, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }

  const data = readData();
  const course = { ...req.body, createdAt: new Date().toISOString() };
  data.courses.push(course);
  writeData(data);
  res.status(201).json({ course });
});

app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.get('/login', (req, res) => res.sendFile(path.join(__dirname, 'login.html')));
app.get('/register', (req, res) => res.sendFile(path.join(__dirname, 'register.html')));
app.get('/dashboard', (req, res) => res.sendFile(path.join(__dirname, 'dashboard.html')));
app.get('/courses', (req, res) => res.sendFile(path.join(__dirname, 'courses.html')));
app.get('/lesson', (req, res) => res.sendFile(path.join(__dirname, 'lesson.html')));
app.get('/quiz', (req, res) => res.sendFile(path.join(__dirname, 'quiz.html')));
app.get('/admin', (req, res) => res.sendFile(path.join(__dirname, 'admin.html')));
app.get('/teacher', (req, res) => res.sendFile(path.join(__dirname, 'teacher.html')));
app.get('/parent', (req, res) => res.sendFile(path.join(__dirname, 'parent.html')));
app.get('/leaderboard', (req, res) => res.sendFile(path.join(__dirname, 'leaderboard.html')));
app.get('/student-journey', (req, res) => res.sendFile(path.join(__dirname, 'student-journey.html')));
app.get('/reset-password', (req, res) => res.sendFile(path.join(__dirname, 'reset-password.html')));

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Pelican Kids Code listening on http://localhost:${PORT}`);
  });
}

module.exports = app;
