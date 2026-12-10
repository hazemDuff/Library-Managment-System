const express = require('express');
const { retrieveAllBooks, retrieveBook } = require('../controllers/bookController.js');
const { verifyUser } = require('../middlewares/authMiddlewares.js');

const bookRouter = express.Router();

// Every books route needs a logged-in user
bookRouter.use(verifyUser);

// All books (supports ?search= ?category= ?available=true)
bookRouter.get('/', retrieveAllBooks);

// One book by id
bookRouter.get('/:id', retrieveBook);

module.exports = bookRouter;