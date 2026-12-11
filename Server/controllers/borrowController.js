const { requestBook, getMyRequests } = require('../services/borrowService.js');

const createBorrowRequest = async (req, res) => {
  const body = req.body || {};
  const bookId = body.bookId;

  if (!Number.isSafeInteger(bookId) || bookId <= 0) {
    return res.status(400).json({
      message: 'Invalid book ID'
    });
  }

  try {
    const result = await requestBook(req.user.id, bookId);

    if (!result.ok) {
      return res.status(result.status).json({
        message: result.message
      });
    }

    return res.status(201).json({
      message: 'Borrow request sent',
      requestId: result.id
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Borrow request error'
    });
  }
};

const listMyRequests = async (req, res) => {
  try {
    const requests = await getMyRequests(req.user.id);

    return res.status(200).json({
      results: requests.length,
      data: requests
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Could not load your requests'
    });
  }
};

module.exports = { createBorrowRequest, listMyRequests };