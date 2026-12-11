const { db } = require('../db.js');
const { getBookById, takeCopy, giveCopyBack } = require('../models/book.js');
const {
  findOpenRequest, createRequest, getRequestsByUser,
  getAllRequests, getOverdueRequests, findRequestForUpdate,
  markApproved, markRejected, markReturned
} = require('../models/borrowRequest.js');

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

// Runs one admin decision inside a transaction:
// all its steps are saved together, or none of them are
async function inTransaction(work) {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();
    const result = await work(connection);

    if (result.ok) {
      await connection.commit();
    } else {
      await connection.rollback();
    }

    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

function listRequests(status) {
  return getAllRequests(status);
}

function listOverdue() {
  return getOverdueRequests();
}

// Admin approves: take one copy and set the due date, together
function approveRequest(requestId, adminId) {
  return inTransaction(async (connection) => {
    const request = await findRequestForUpdate(connection, requestId);

    if (!request) {
      return { ok: false, status: 404, message: 'Request not found' };
    }

    if (request.status !== 'pending') {
      return { ok: false, status: 409, message: 'Only pending requests can be approved' };
    }

    const taken = await takeCopy(connection, request.book_id);

    if (taken === 0) {
      return { ok: false, status: 409, message: 'No copies are available to lend' };
    }

    await markApproved(connection, requestId, adminId);
    return { ok: true, userId: request.user_id, bookId: request.book_id };
  });
}

// Admin rejects: availability does not change
function rejectRequest(requestId, adminId) {
  return inTransaction(async (connection) => {
    const request = await findRequestForUpdate(connection, requestId);

    if (!request) {
      return { ok: false, status: 404, message: 'Request not found' };
    }

    if (request.status !== 'pending') {
      return { ok: false, status: 409, message: 'Only pending requests can be rejected' };
    }

    await markRejected(connection, requestId, adminId);
    return { ok: true, userId: request.user_id, bookId: request.book_id };
  });
}

// Admin records a return: give the copy back
function returnRequest(requestId) {
  return inTransaction(async (connection) => {
    const request = await findRequestForUpdate(connection, requestId);

    if (!request) {
      return { ok: false, status: 404, message: 'Request not found' };
    }

    if (request.status !== 'approved') {
      return { ok: false, status: 409, message: 'Only approved requests can be returned' };
    }

    await giveCopyBack(connection, request.book_id);
    await markReturned(connection, requestId);
    return { ok: true, userId: request.user_id, bookId: request.book_id };
  });
}

module.exports = {
  requestBook, getMyRequests,
  listRequests, listOverdue,
  approveRequest, rejectRequest, returnRequest
};