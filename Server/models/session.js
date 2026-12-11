const crypto = require('crypto');
const { db } = require('../db.js');

// The database stores only a hash of the session id, never the id itself
function hashSessionId(sessionId) {
  return crypto.createHash('sha256').update(sessionId).digest('hex');
}

// Save a new session for a user
async function createSession(userId, sessionId, expiresAt) {
  await db.execute(
    `INSERT INTO sessions (user_id, session_hash, expires_at)
     VALUES (?, ?, ?)`,
    [userId, hashSessionId(sessionId), expiresAt]
  );
}

// Find a session that has not expired, together with its user
async function findValidSession(sessionId) {
  const [rows] = await db.execute(
    `SELECT u.id, u.full_name, u.email, u.role, u.is_blocked
     FROM sessions AS s
     INNER JOIN users AS u ON s.user_id = u.id
     WHERE s.session_hash = ? AND s.expires_at > UTC_TIMESTAMP()`,
    [hashSessionId(sessionId)]
  );
  return rows[0];
}

// Delete one session (used for logout)
async function deleteSession(sessionId) {
  await db.execute(
    'DELETE FROM sessions WHERE session_hash = ?',
    [hashSessionId(sessionId)]
  );
}

// Delete every session of one user (used after a password change)
async function deleteUserSessions(userId) {
  await db.execute(
    'DELETE FROM sessions WHERE user_id = ?',
    [userId]
  );
}

module.exports = { createSession, findValidSession, deleteSession, deleteUserSessions };