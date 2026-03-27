// backend/src/app.js
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const trackingRoutes = require('./routes/trackingRoutes');

const app = express();

// Connect to MongoDB
connectDB();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/tracking', trackingRoutes);

app.get('/', (req, res) => {
  res.send('VEDANCO API RUNNING...');
});

module.exports = app;
