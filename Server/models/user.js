const { db } = require('../db.js');

// Find a user by email (used for login and to stop duplicate accounts)
async function findUserByEmail(email) {
  const [rows] = await db.execute(
    `SELECT id, full_name, email, password_hash, role, is_blocked
     FROM users WHERE email = ?`,
    [email]
  );
  return rows[0];
}

// Add a new user. The role is not passed in: the table makes everyone a normal user
async function createUser(fullName, email, passwordHash) {
  const [result] = await db.execute(
    `INSERT INTO users (full_name, email, password_hash)
     VALUES (?, ?, ?)`,
    [fullName, email, passwordHash]
  );
  return result.insertId;
}

module.exports = { findUserByEmail, createUser };