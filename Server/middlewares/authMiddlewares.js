const { findValidSession } = require('../models/session.js');

const verifyUser = async (req, res, next) => {
  const sessionId = req.cookies.sid;

  if (typeof sessionId !== 'string' || sessionId === '') {
    return res.status(401).json({
      message: 'Authentication required: please log in.'
    });
  }

  try {
    const user = await findValidSession(sessionId);

    if (!user) {
      return res.status(401).json({
        message: 'Session expired or invalid: please log in again.'
      });
    }

    if (user.is_blocked) {
      return res.status(403).json({
        message: 'This account is blocked.'
      });
    }

    req.user = {
      id: user.id,
      fullName: user.full_name,
      email: user.email,
      role: user.role
    };

    next();
  } catch (error) {
    return res.status(500).json({
      message: 'Authentication error'
    });
  }
};

const verifyAdmin = (req, res, next) => {
  verifyUser(req, res, () => {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        message: 'Access denied: admin only'
      });
    }

    next();
  });
};

module.exports = { verifyUser, verifyAdmin };