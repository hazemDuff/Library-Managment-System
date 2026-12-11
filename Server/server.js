const { app } = require('./index.js');
const {
  db,
  createUserTable,
  createBookTable,
  createBorrowRequestTable,
  createSessionTable,
} = require('./db.js');
const dotenv = require('dotenv');
const { attachWebSocket } = require('./utils/websocket.js');
dotenv.config();

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '127.0.0.1';

async function startServer() {
  try {
    await db.query(createUserTable);
    await db.query(createBookTable);
    await db.query(createBorrowRequestTable);
    await db.query(createSessionTable);

     const server = app.listen(PORT, HOST, () => {
      console.log(`Server is running at http://${HOST}:${PORT}`);
    });

    attachWebSocket(server);
  } catch (error) {
    console.error('Error starting the server:', error);
    await db.end();
  }
}

startServer();