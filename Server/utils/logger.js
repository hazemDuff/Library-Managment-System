const fs = require('fs');
const path = require('path');

const logDirectory = path.join(__dirname, '..', 'logs');
const logFile = path.join(logDirectory, 'security.log');

// Create the logs folder once, when the server starts
fs.mkdirSync(logDirectory, { recursive: true });

// Write one security event as one line of JSON
function logEvent(event, details = {}) {
  const entry = {
    time: new Date().toISOString(),
    event,
    ...details
  };
  const line = JSON.stringify(entry);

  console.log(`[security] ${line}`);

  fs.appendFile(logFile, line + '\n', (error) => {
    if (error) {
      console.error('Could not write to the security log');
    }
  });
}

module.exports = { logEvent };