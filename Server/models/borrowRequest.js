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

// All requests with user and book details, optionally only one status
async function getAllRequests(status) {
  let sql = `SELECT br.id, br.status, br.requested_at, br.decided_at, br.due_date, br.returned_at,
                    u.id AS user_id, u.full_name, u.email,
                    b.id AS book_id, b.title
             FROM borrow_requests br
             JOIN users u ON u.id = br.user_id
             JOIN books b ON b.id = br.book_id
             WHERE 1 = 1`;
  const values = [];

  if (status) {
    sql += ' AND br.status = ?';
    values.push(status);
  }

  sql += ' ORDER BY br.requested_at DESC';

  const [rows] = await db.execute(sql, values);
  return rows;
}

// Approved requests whose due date has passed and that are not returned
async function getOverdueRequests() {
  const [rows] = await db.execute(
    `SELECT br.id, br.due_date,
            u.id AS user_id, u.full_name, u.email,
            b.id AS book_id, b.title
     FROM borrow_requests br
     JOIN users u ON u.id = br.user_id
     JOIN books b ON b.id = br.book_id
     WHERE br.status = 'approved' AND br.due_date < UTC_TIMESTAMP()
     ORDER BY br.due_date`
  );
  return rows;
}

// Load one request and lock its row until the transaction ends
async function findRequestForUpdate(connection, id) {
  const [rows] = await connection.execute(
    'SELECT id, user_id, book_id, status FROM borrow_requests WHERE id = ? FOR UPDATE',
    [id]
  );
  return rows[0];
}

// Approve: record the admin, the time and a due date 14 days from now
async function markApproved(connection, id, adminId) {
  await connection.execute(
    `UPDATE borrow_requests
     SET status = 'approved', decided_by = ?, decided_at = UTC_TIMESTAMP(),
         due_date = DATE_ADD(UTC_TIMESTAMP(), INTERVAL 14 DAY)
     WHERE id = ?`,
    [adminId, id]
  );
}

// Reject: record the admin and the time
async function markRejected(connection, id, adminId) {
  await connection.execute(
    `UPDATE borrow_requests
     SET status = 'rejected', decided_by = ?, decided_at = UTC_TIMESTAMP()
     WHERE id = ?`,
    [adminId, id]
  );
}

// Return: record the time the book came back
async function markReturned(connection, id) {
  await connection.execute(
    `UPDATE borrow_requests
     SET status = 'returned', returned_at = UTC_TIMESTAMP()
     WHERE id = ?`,
    [id]
  );
}

module.exports = {
  findOpenRequest, createRequest, getRequestsByUser,
  getAllRequests, getOverdueRequests, findRequestForUpdate,
  markApproved, markRejected, markReturned
};