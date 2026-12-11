const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
const { logEvent } = require('./utils/logger.js');
const userRouter = require('./routes/userRoutes.js');
dotenv.config();

const bookRouter = require('./routes/bookRoutes.js');
const authRouter = require('./routes/authRoutes.js');
const borrowRouter = require('./routes/borrowRoutes.js');
const adminRouter = require('./routes/adminRoutes.js');


const app = express();

// Replies 429 and logs who was blocked by the rate limiter
const rateLimitHandler = (message) => (req, res, next, options) => {
  logEvent('RATE_LIMITED', { ip: req.ip, path: req.originalUrl });
  res.status(options.statusCode).json({ status: 'fail', message });
};

// Each IP can make 100 requests every 15 minutes
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  handler: rateLimitHandler('Too many requests, please try again later.'),
});

// Stricter limit for register and login: stops password guessing
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  handler: rateLimitHandler('Too many attempts, please try again later.'),
});

app.use(express.json());
app.use(cors({
  origin: ['http://127.0.0.1:5500', 'http://localhost:5500'],
  credentials: true,
}));
app.use(cookieParser());
app.use(limiter);

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/books', bookRouter);
app.use('/auth/login', authLimiter);
app.use('/auth/register', authLimiter);
app.use('/auth', authRouter);
app.use('/borrow', borrowRouter);
app.use('/admin', adminRouter);
app.use('/users', userRouter);
app.use((req, res) => {
  res.status(404).json({ status: 'fail', message: 'Route not found.' });
});

// Catches errors such as invalid JSON, and replies without any internal details
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ status: 'fail', message: 'Invalid JSON in request body.' });
  }

  return res.status(500).json({ status: 'fail', message: 'Something went wrong.' });
});

module.exports = { app };