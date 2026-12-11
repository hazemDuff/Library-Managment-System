const express = require('express');
const { createBorrowRequest, listMyRequests } = require('../controllers/borrowController.js');
const { verifyUser } = require('../middlewares/authMiddlewares.js');

const borrowRouter = express.Router();

borrowRouter.use(verifyUser);

borrowRouter.post('/', createBorrowRequest);
borrowRouter.get('/my', listMyRequests);

module.exports = borrowRouter;