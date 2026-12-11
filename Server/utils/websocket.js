const crypto = require('crypto');
const { findValidSession } = require('../models/session.js');
const { logEvent } = require('./logger.js');

// Fixed text from the WebSocket standard, used in the handshake
const WEBSOCKET_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
const ALLOWED_ORIGINS = ['http://127.0.0.1:5500', 'http://localhost:5500'];

// user id -> that user's open connections
const connections = new Map();

// The handshake answer: hash the browser's key plus the fixed text
function makeAcceptKey(clientKey) {
  return crypto
    .createHash('sha1')
    .update(clientKey + WEBSOCKET_GUID)
    .digest('base64');
}

// Build one text message in the WebSocket format (server to browser)
function makeTextFrame(text) {
  const payload = Buffer.from(text, 'utf8');
  const length = payload.length;
  let header;

  if (length < 126) {
    header = Buffer.from([0x81, length]);
  } else if (length < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x81;
    header[1] = 126;
    header.writeUInt16BE(length, 2);
  } else {
    throw new Error('Message too long');
  }

  return Buffer.concat([header, payload]);
}

// Read one cookie value out of the raw Cookie header
function readCookie(cookieHeader, name) {
  if (!cookieHeader) {
    return null;
  }

  for (const part of cookieHeader.split(';')) {
    const [key, ...rest] = part.trim().split('=');

    if (key === name) {
      return rest.join('=');
    }
  }

  return null;
}

function addConnection(userId, socket) {
  if (!connections.has(userId)) {
    connections.set(userId, new Set());
  }

  connections.get(userId).add(socket);
}

function removeConnection(userId, socket) {
  const sockets = connections.get(userId);

  if (!sockets) {
    return;
  }

  sockets.delete(socket);

  if (sockets.size === 0) {
    connections.delete(userId);
  }
}

// Refuse the upgrade with a plain HTTP error and close the connection
function rejectUpgrade(socket, status) {
  socket.write(`HTTP/1.1 ${status}\r\nConnection: close\r\n\r\n`);
  socket.destroy();
}

// Listen for browsers asking to switch from HTTP to WebSocket
function attachWebSocket(server) {
  server.on('upgrade', async (req, socket) => {
    try {
      const origin = req.headers.origin;
      const key = req.headers['sec-websocket-key'];

      if ((origin && !ALLOWED_ORIGINS.includes(origin)) || !key) {
        logEvent('WEBSOCKET_REJECTED', { reason: 'bad origin', ip: req.socket.remoteAddress });
        return rejectUpgrade(socket, '403 Forbidden');
      }

      const sessionId = readCookie(req.headers.cookie, 'sid');
      const user = sessionId ? await findValidSession(sessionId) : null;

      if (!user || user.is_blocked) {
        logEvent('WEBSOCKET_REJECTED', { reason: 'no valid session', ip: req.socket.remoteAddress });
        return rejectUpgrade(socket, '401 Unauthorized');
      }

      socket.write(
        'HTTP/1.1 101 Switching Protocols\r\n' +
        'Upgrade: websocket\r\n' +
        'Connection: Upgrade\r\n' +
        `Sec-WebSocket-Accept: ${makeAcceptKey(key)}\r\n\r\n`
      );

      addConnection(user.id, socket);
      logEvent('WEBSOCKET_CONNECTED', { userId: user.id });

      socket.on('data', (data) => {
        // Opcode 8 means the browser wants to close the connection
        if ((data[0] & 0x0f) === 0x8) {
          socket.end();
        }
      });

      socket.on('close', () => removeConnection(user.id, socket));
      socket.on('error', () => removeConnection(user.id, socket));
    } catch (error) {
      rejectUpgrade(socket, '500 Internal Server Error');
    }
  });
}

// Send a message to every open connection of one user
function notifyUser(userId, message) {
  const sockets = connections.get(userId);

  if (!sockets) {
    return;
  }

  const frame = makeTextFrame(JSON.stringify(message));

  for (const socket of sockets) {
    socket.write(frame);
  }
}

module.exports = { attachWebSocket, notifyUser, makeAcceptKey, makeTextFrame };