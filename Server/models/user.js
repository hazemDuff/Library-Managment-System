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

// All users for the admin list: never includes the password hash
async function getAllUsers() {
  const [rows] = await db.execute(
    'SELECT id, full_name, email, role, is_blocked, created_at FROM users ORDER BY created_at DESC'
  );
  return rows;
}

// One user's id, role and blocked flag
async function findUserById(id) {
  const [rows] = await db.execute(
    'SELECT id, role, is_blocked FROM users WHERE id = ?',
    [id]
  );
  return rows[0];
}

// Block or unblock a user
async function setUserBlocked(id, blocked) {
  await db.execute(
    'UPDATE users SET is_blocked = ? WHERE id = ?',
    [blocked ? 1 : 0, id]
  );
}

// Only the id and the hash: used to check the current password
async function findUserWithHash(id) {
  const [rows] = await db.execute(
    'SELECT id, password_hash FROM users WHERE id = ?',
    [id]
  );
  return rows[0];
}

async function updateFullName(id, fullName) {
  await db.execute(
    'UPDATE users SET full_name = ? WHERE id = ?',
    [fullName, id]
  );
}

async function updatePasswordHash(id, passwordHash) {
  await db.execute(
    'UPDATE users SET password_hash = ? WHERE id = ?',
    [passwordHash, id]
  );
}

module.exports = {
  findUserByEmail, createUser, getAllUsers, findUserById, setUserBlocked,
  findUserWithHash, updateFullName, updatePasswordHash
};