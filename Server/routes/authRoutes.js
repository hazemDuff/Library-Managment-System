const express = require('express');
const {
  registerUser,
  loginUser,
  logoutUser,
  getMe
} = require('../controllers/authController.js');
const { verifyUser } = require('../middlewares/authMiddlewares.js');

const authRouter = express.Router();

authRouter.post('/register', registerUser);
authRouter.post('/login', loginUser);
authRouter.post('/logout', logoutUser);
authRouter.get('/me', verifyUser, getMe);

module.exports = authRouter;