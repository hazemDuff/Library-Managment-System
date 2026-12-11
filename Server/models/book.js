const { db } = require('../db.js');

// Get all books, with optional search, category and availability filters
async function getAllBooks(search, category, onlyAvailable) {
  let sql = `SELECT id, title, author, category, description, total_copies, available_copies
             FROM books WHERE 1 = 1`;
  const values = [];

  if (search) {
    sql += ' AND (title LIKE ? OR author LIKE ?)';
    values.push(`%${search}%`, `%${search}%`);
  }
  if (category) {
    sql += ' AND category = ?';
    values.push(category);
  }
  if (onlyAvailable) {
    sql += ' AND available_copies > 0';
  }

  sql += ' ORDER BY title';

  const [rows] = await db.execute(sql, values);
  return rows;
}

// Get one book by its id
async function getBookById(id) {
  const [rows] = await db.execute(
    `SELECT id, title, author, category, description, total_copies, available_copies
     FROM books WHERE id = ?`,
    [id]
  );
  return rows[0];
}

// Add a new book: every copy starts as available
async function createBook(title, author, category, description, totalCopies) {
  const [result] = await db.execute(
    `INSERT INTO books (title, author, category, description, total_copies, available_copies)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [title, author, category, description, totalCopies, totalCopies]
  );
  return result.insertId;
}

// Change a book's details and copy counts
async function updateBook(id, title, author, category, description, totalCopies, availableCopies) {
  const [result] = await db.execute(
    `UPDATE books
     SET title = ?, author = ?, category = ?, description = ?,
         total_copies = ?, available_copies = ?
     WHERE id = ?`,
    [title, author, category, description, totalCopies, availableCopies, id]
  );
  return result.affectedRows;
}

// Delete a book, returns how many rows were deleted (0 or 1)
async function deleteBook(id) {
  const [result] = await db.execute('DELETE FROM books WHERE id = ?', [id]);
  return result.affectedRows;
}

// Take one copy: only works while at least one copy is available
async function takeCopy(connection, bookId) {
  const [result] = await connection.execute(
    'UPDATE books SET available_copies = available_copies - 1 WHERE id = ? AND available_copies > 0',
    [bookId]
  );
  return result.affectedRows;
}

// Put one copy back: never goes above the total
async function giveCopyBack(connection, bookId) {
  await connection.execute(
    'UPDATE books SET available_copies = available_copies + 1 WHERE id = ? AND available_copies < total_copies',
    [bookId]
  );
}

module.exports = {
  getAllBooks, getBookById, createBook, updateBook, deleteBook,
  takeCopy, giveCopyBack
};