// backend/src/server.js
const http = require('http');
const app = require('./app');
const socketConfig = require('./config/socket');

const PORT = process.env.PORT || 5001;
const server = http.createServer(app);

// Initialize Socket.io
socketConfig.init(server);

server.listen(PORT, () => {
  console.log(`🚀 VEDANCO Backend Server running on port ${PORT}`);
});
