const { app } = require('./index.js');
const { db } = require('./db.js');
const dotenv = require('dotenv');
dotenv.config();

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '127.0.0.1';

async function startServer() {
  try {
    await db.query('SELECT 1');
    app.listen(PORT, HOST, () => {
      console.log(`Server is running at http://${HOST}:${PORT}`);
    });
  } catch (error) {
    console.error('Error connecting to the database:', error);
    await db.end();
  }
}

startServer();