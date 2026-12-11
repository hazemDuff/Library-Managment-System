const express = require('express');
const { updateMe } = require('../controllers/userController.js');
const { verifyUser } = require('../middlewares/authMiddlewares.js');

const userRouter = express.Router();

userRouter.use(verifyUser);

userRouter.put('/me', updateMe);

module.exports = userRouter;