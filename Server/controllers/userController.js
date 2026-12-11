const bcrypt = require('bcrypt');
const { findUserWithHash, updateFullName, updatePasswordHash } = require('../models/user.js');
const { deleteUserSessions } = require('../models/session.js');
const { cleanText, validatePassword, validateFullName } = require('../utils/validators.js');
const { logEvent } = require('../utils/logger.js');

const cookieSecure = process.env.COOKIE_SECURE === 'true';

const updateMe = async (req, res) => {
  const body = req.body || {};
  const wantsName = body.fullName !== undefined;
  const wantsPassword = body.newPassword !== undefined;

  if (!wantsName && !wantsPassword) {
    return res.status(400).json({
      message: 'Send a new full name, a new password, or both'
    });
  }

  const fullName = cleanText(body.fullName);
  const errors = [];

  if (wantsName) {
    errors.push(...validateFullName(fullName));
  }

  if (wantsPassword) {
    errors.push(...validatePassword(body.newPassword));
  }

  if (errors.length > 0) {
    return res.status(400).json({
      message: 'Invalid input',
      errors
    });
  }

  try {
    if (wantsPassword) {
      if (typeof body.currentPassword !== 'string' || body.currentPassword === '') {
        return res.status(400).json({
          message: 'Current password is required to set a new password'
        });
      }

      const user = await findUserWithHash(req.user.id);
      const isMatch = await bcrypt.compare(body.currentPassword, user.password_hash);

      if (!isMatch) {
        logEvent('PASSWORD_CHANGE_FAILED', { userId: req.user.id, ip: req.ip });

        return res.status(403).json({
          message: 'Current password is incorrect'
        });
      }
    }

    if (wantsName) {
      await updateFullName(req.user.id, fullName);
    }

    if (wantsPassword) {
      const newHash = await bcrypt.hash(body.newPassword, 12);

      await updatePasswordHash(req.user.id, newHash);
      await deleteUserSessions(req.user.id);

      res.clearCookie('sid', {
        httpOnly: true,
        secure: cookieSecure,
        sameSite: 'strict'
      });

      logEvent('PASSWORD_CHANGED', { userId: req.user.id, ip: req.ip });

      return res.status(200).json({
        message: 'Password changed. Please log in again.'
      });
    }

    logEvent('PROFILE_UPDATED', { userId: req.user.id });

    return res.status(200).json({
      message: 'Profile updated successfully',
      user: { ...req.user, fullName }
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Could not update the profile'
    });
  }
};

module.exports = { updateMe };