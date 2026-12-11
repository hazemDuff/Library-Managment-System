const { db } = require('../db.js');

// Does this user already have an open request (pending or approved) for this book?
async function findOpenRequest(userId, bookId) {
  const [rows] = await db.execute(
    "SELECT id FROM borrow_requests WHERE user_id = ? AND book_id = ? AND status IN ('pending', 'approved')",
    [userId, bookId]
  );
  return rows[0];
}

// Save a new request as pending
async function createRequest(userId, bookId) {
  const [result] = await db.execute(
    "INSERT INTO borrow_requests (user_id, book_id, status, requested_at) VALUES (?, ?, 'pending', UTC_TIMESTAMP())",
    [userId, bookId]
  );
  return result.insertId;
}

// All requests of one user, newest first, with the book details
async function getRequestsByUser(userId) {
  const [rows] = await db.execute(
    `SELECT br.id, br.status, br.requested_at, br.due_date, br.returned_at,
            b.id AS book_id, b.title, b.author
     FROM borrow_requests br
     JOIN books b ON b.id = br.book_id
     WHERE br.user_id = ?
     ORDER BY br.requested_at DESC`,
    [userId]
  );
  return rows;
}

module.exports = { findOpenRequest, createRequest, getRequestsByUser };