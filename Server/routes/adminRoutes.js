const express = require('express');
const { addBook, editBook, removeBook } = require('../controllers/adminController.js');
const { verifyAdmin } = require('../middlewares/authMiddlewares.js');

const adminRouter = express.Router();

adminRouter.use(verifyAdmin);

adminRouter.post('/books', addBook);
adminRouter.put('/books/:id', editBook);
adminRouter.delete('/books/:id', removeBook);

module.exports = adminRouter;