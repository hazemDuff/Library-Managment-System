const express = require('express');
const dotenv = require('dotenv');
dotenv.config();

const app = express();

app.use(express.json());

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});


app.use((req, res) => {
  res.status(404).json({ status: 'fail', message: 'Route not found.' });
});

module.exports = { app };