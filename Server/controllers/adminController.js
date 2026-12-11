const { getBookById, createBook, updateBook, deleteBook } = require('../models/book.js');
const { cleanText, validateBook } = require('../utils/validators.js');

// Read and clean the book fields from the request body
const readBookBody = (body) => ({
  title: cleanText(body.title),
  author: cleanText(body.author),
  category: cleanText(body.category),
  description: cleanText(body.description),
  totalCopies: body.totalCopies
});

const addBook = async (req, res) => {
  const book = readBookBody(req.body || {});
  const errors = validateBook(book);

  if (errors.length > 0) {
    return res.status(400).json({
      message: 'Invalid input',
      errors
    });
  }

  try {
    const id = await createBook(
      book.title, book.author, book.category, book.description, book.totalCopies
    );

    return res.status(201).json({
      message: 'Book added successfully',
      bookId: id
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Could not add the book'
    });
  }
};

const editBook = async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({
      message: 'Invalid book ID'
    });
  }

  const book = readBookBody(req.body || {});
  const errors = validateBook(book);

  if (errors.length > 0) {
    return res.status(400).json({
      message: 'Invalid input',
      errors
    });
  }

  try {
    const current = await getBookById(id);

    if (!current) {
      return res.status(404).json({
        message: 'Book not found'
      });
    }

    // Copies that are out on loan right now
    const onLoan = current.total_copies - current.available_copies;

    if (book.totalCopies < onLoan) {
      return res.status(409).json({
        message: `Total copies cannot be lower than the ${onLoan} copies currently borrowed`
      });
    }

    await updateBook(
      id, book.title, book.author, book.category, book.description,
      book.totalCopies, book.totalCopies - onLoan
    );

    return res.status(200).json({
      message: 'Book updated successfully'
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Could not update the book'
    });
  }
};

const removeBook = async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({
      message: 'Invalid book ID'
    });
  }

  try {
    const deleted = await deleteBook(id);

    if (deleted === 0) {
      return res.status(404).json({
        message: 'Book not found'
      });
    }

    return res.status(200).json({
      message: 'Book deleted successfully'
    });
  } catch (error) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({
        message: 'This book has borrow history and cannot be deleted'
      });
    }

    return res.status(500).json({
      message: 'Could not delete the book'
    });
  }
};

module.exports = { addBook, editBook, removeBook };