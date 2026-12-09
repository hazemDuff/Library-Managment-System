const express = require('express');
const { retrieveAllBooks, retrieveBook } = require('../controllers/bookController.js');

const bookRouter = express.Router();

// All books (supports ?search= ?category= ?available=true)
bookRouter.get('/', retrieveAllBooks);

// One book by id
bookRouter.get('/:id', retrieveBook);

module.exports = bookRouter;