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

module.exports = { getAllBooks, getBookById };