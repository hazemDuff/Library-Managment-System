const express = require('express');
const {
  addBook, editBook, removeBook,
  listBorrowRequests, listOverdueRequests,
  approveBorrowRequest, rejectBorrowRequest, returnBorrowRequest,
  listUsers, blockUser, unblockUser
} = require('../controllers/adminController.js');
const { verifyAdmin } = require('../middlewares/authMiddlewares.js');

const adminRouter = express.Router();

adminRouter.use(verifyAdmin);

adminRouter.post('/books', addBook);
adminRouter.put('/books/:id', editBook);
adminRouter.delete('/books/:id', removeBook);
adminRouter.get('/borrow', listBorrowRequests);
adminRouter.get('/borrow/overdue', listOverdueRequests);
adminRouter.put('/borrow/:id/approve', approveBorrowRequest);
adminRouter.put('/borrow/:id/reject', rejectBorrowRequest);
adminRouter.put('/borrow/:id/return', returnBorrowRequest);
adminRouter.get('/users', listUsers);
adminRouter.put('/users/:id/block', blockUser);
adminRouter.put('/users/:id/unblock', unblockUser);

module.exports = adminRouter;