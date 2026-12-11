const { getBookById } = require('../models/book.js');
const { findOpenRequest, createRequest, getRequestsByUser } = require('../models/borrowRequest.js');

// Sara asks to borrow a book: check the rules, then save a pending request
async function requestBook(userId, bookId) {
  const book = await getBookById(bookId);

  if (!book) {
    return { ok: false, status: 404, message: 'Book not found' };
  }

  if (book.available_copies < 1) {
    return { ok: false, status: 409, message: 'No copies are available right now' };
  }

  const openRequest = await findOpenRequest(userId, bookId);

  if (openRequest) {
    return { ok: false, status: 409, message: 'You already have an open request for this book' };
  }

  const id = await createRequest(userId, bookId);
  return { ok: true, id };
}

// The list of one user's own requests
async function getMyRequests(userId) {
  return getRequestsByUser(userId);
}

module.exports = { requestBook, getMyRequests };