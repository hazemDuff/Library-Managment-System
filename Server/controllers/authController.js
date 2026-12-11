const bcrypt = require('bcrypt');
const { findUserByEmail, createUser } = require('../models/user.js');
const {
  validatePassword,
  cleanText,
  cleanEmail,
  validateEmail,
  validateFullName
} = require('../utils/validators.js');
const crypto = require('crypto');
const { createSession, deleteSession } = require('../models/session.js');
const { logEvent } = require('../utils/logger.js');


const SESSION_MAX_AGE = 2 * 60 * 60 * 1000; // 2 hours in milliseconds
const cookieSecure = process.env.COOKIE_SECURE === 'true';

const cookieOptions = {
  httpOnly: true,
  secure: cookieSecure,
  sameSite: 'strict',
  maxAge: SESSION_MAX_AGE
};

const registerUser = async (req, res) => {
  const body = req.body || {};
  const fullName = cleanText(body.fullName);
  const email = cleanEmail(body.email);
  const password = body.password;

  const errors = [
    ...validateFullName(fullName),
    ...validateEmail(email),
    ...validatePassword(password)
  ];

  if (errors.length > 0) {
    return res.status(400).json({
      message: 'Invalid input',
      errors
    });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const id = await createUser(fullName, email, passwordHash);
    logEvent('USER_REGISTERED', { userId: id, email, ip: req.ip });

    return res.status(201).json({
      message: 'User registered successfully',
      user: { id, fullName, email, role: 'user' }
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        message: 'Email already registered'
      });
    }

    return res.status(500).json({
      message: 'Registration error'
    });
  }
};

const loginUser = async (req, res) => {
  const body = req.body || {};
  const email = cleanEmail(body.email);
  const password = body.password;

  if (!email || typeof password !== 'string' || password === '') {
    return res.status(400).json({
      message: 'Please provide both email and password.'
    });
  }

  try {
    const user = await findUserByEmail(email);

    if (!user) {
      logEvent('LOGIN_FAILED', { email, ip: req.ip, reason: 'unknown email' });
      return res.status(401).json({
        message: 'Invalid email or password.'
      });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);

    if (!isMatch) {
      logEvent('LOGIN_FAILED', { email, ip: req.ip, reason: 'wrong password' });
      return res.status(401).json({
        message: 'Invalid email or password.'
      });
    }

    if (user.is_blocked) {
      logEvent('LOGIN_BLOCKED_USER', { userId: user.id, ip: req.ip });
      return res.status(403).json({
        message: 'This account is blocked.'
      });
    }
    const sessionId = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + SESSION_MAX_AGE);

    await createSession(user.id, sessionId, expiresAt);

    logEvent('LOGIN_SUCCESS', { userId: user.id, ip: req.ip });
    res.cookie('sid', sessionId, cookieOptions);

    return res.status(200).json({
      message: 'User logged in successfully',
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Login error'
    });
  }
};


const logoutUser = async (req, res) => {
  const sessionId = req.cookies.sid;

  try {
    if (typeof sessionId === 'string' && sessionId !== '') {
      await deleteSession(sessionId);
      logEvent('LOGOUT', { ip: req.ip });
    }

    res.clearCookie('sid', {
      httpOnly: true,
      secure: cookieSecure,
      sameSite: 'strict'
    });

    return res.status(200).json({
      message: 'User logged out successfully'
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Logout error'
    });
  }
};

const getMe = (req, res) => {
  return res.status(200).json({
    user: req.user
  });
};

module.exports = { registerUser, loginUser, logoutUser, getMe };