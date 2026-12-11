const { getBookById, createBook, updateBook, deleteBook } = require('../models/book.js');
const { cleanText, validateBook } = require('../utils/validators.js');
const { listRequests, listOverdue, approveRequest, rejectRequest, returnRequest } = require('../services/borrowService.js');
const { getAllUsers, findUserById, setUserBlocked } = require('../models/user.js');
const { logEvent } = require('../utils/logger.js');
const { notifyUser } = require('../utils/websocket.js');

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

    logEvent('BOOK_ADDED', { adminId: req.user.id, bookId: id });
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

    logEvent('BOOK_UPDATED', { adminId: req.user.id, bookId: id });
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

    logEvent('BOOK_DELETED', { adminId: req.user.id, bookId: id }); 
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

const REQUEST_STATUSES = ['pending', 'approved', 'rejected', 'returned'];

// Turn a URL value into a positive whole number, or null if it is not one
const readId = (value) => {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
};

// Send the service's answer: its error, or our success message
const sendResult = (req, res, result, successMessage, event) => {
  if (!result.ok) {
    return res.status(result.status).json({ message: result.message });
  }

  const requestId = Number(req.params.id);

  logEvent(event, { adminId: req.user.id, requestId });
  notifyUser(result.userId, { event, requestId, bookId: result.bookId });

  return res.status(200).json({ message: successMessage });
};

const listBorrowRequests = async (req, res) => {
  const status = req.query.status;

  if (status !== undefined && !REQUEST_STATUSES.includes(status)) {
    return res.status(400).json({
      message: 'Status must be pending, approved, rejected or returned'
    });
  }

  try {
    const requests = await listRequests(status);

    return res.status(200).json({
      results: requests.length,
      data: requests
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Could not load the requests'
    });
  }
};

const listOverdueRequests = async (req, res) => {
  try {
    const requests = await listOverdue();

    return res.status(200).json({
      results: requests.length,
      data: requests
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Could not load the overdue requests'
    });
  }
};

const approveBorrowRequest = async (req, res) => {
  const id = readId(req.params.id);

  if (!id) {
    return res.status(400).json({ message: 'Invalid request ID' });
  }

  try {
    const result = await approveRequest(id, req.user.id);
    return sendResult(req, res, result, 'Request approved', 'REQUEST_APPROVED');
  } catch (error) {
    return res.status(500).json({ message: 'Could not approve the request' });
  }
};

const rejectBorrowRequest = async (req, res) => {
  const id = readId(req.params.id);

  if (!id) {
    return res.status(400).json({ message: 'Invalid request ID' });
  }

  try {
    const result = await rejectRequest(id, req.user.id);
    return sendResult(req, res, result, 'Request rejected', 'REQUEST_REJECTED');
  } catch (error) {
    return res.status(500).json({ message: 'Could not reject the request' });
  }
};

const returnBorrowRequest = async (req, res) => {
  const id = readId(req.params.id);

  if (!id) {
    return res.status(400).json({ message: 'Invalid request ID' });
  }

  try {
    const result = await returnRequest(id);
    return sendResult(req, res, result, 'Return recorded', 'REQUEST_RETURNED');
  } catch (error) {
    return res.status(500).json({ message: 'Could not record the return' });
  }
};

const listUsers = async (req, res) => {
  try {
    const users = await getAllUsers();

    return res.status(200).json({
      results: users.length,
      data: users
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Could not load the users'
    });
  }
};

// Shared by block and unblock: they only differ in the flag
const changeBlockStatus = async (req, res, blocked) => {
  const id = readId(req.params.id);

  if (!id) {
    return res.status(400).json({ message: 'Invalid user ID' });
  }

  try {
    const target = await findUserById(id);

    if (!target) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (target.role === 'admin') {
      return res.status(409).json({ message: 'Admin accounts cannot be blocked' });
    }

    await setUserBlocked(id, blocked);
    
    logEvent(blocked ? 'USER_BLOCKED' : 'USER_UNBLOCKED', { adminId: req.user.id, userId: id });

    return res.status(200).json({
      message: blocked ? 'User blocked' : 'User unblocked'
    });
  } catch (error) {
    return res.status(500).json({ message: 'Could not change the user' });
  }
};

const blockUser = (req, res) => changeBlockStatus(req, res, true);
const unblockUser = (req, res) => changeBlockStatus(req, res, false);

module.exports = {
  addBook, editBook, removeBook,
  listBorrowRequests, listOverdueRequests,
  approveBorrowRequest, rejectBorrowRequest, returnBorrowRequest,
  listUsers, blockUser, unblockUser
};