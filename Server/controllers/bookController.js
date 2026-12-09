const { getAllBooks, getBookById } = require('../models/book.js');

const retrieveAllBooks = async (req, res) => {
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const onlyAvailable = req.query.available === 'true';

  try {
    const books = await getAllBooks(search, category, onlyAvailable);

    return res.status(200).json({
      status: 'success',
      results: books.length,
      data: books
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Database error'
    });
  }
};

const retrieveBook = async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({
      message: 'Invalid book ID'
    });
  }

  try {
    const book = await getBookById(id);

    if (!book) {
      return res.status(404).json({
        message: 'Book not found'
      });
    }

    return res.status(200).json({
      data: book
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Database error'
    });
  }
};

module.exports = { retrieveAllBooks, retrieveBook };