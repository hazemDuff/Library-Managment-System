const express = require('express');
const { registerUser, loginUser } = require('../controllers/authController.js');

const authRouter = express.Router();

// Create a new account
authRouter.post('/register', registerUser);

// Log in
authRouter.post('/login', loginUser);

module.exports = authRouter;