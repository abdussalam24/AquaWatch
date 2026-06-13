// server.js - AquaWatch IoT Water Monitoring Backend
require('dotenv').config();

const express = require('express');
const cors = require('cors');

const sensorRoutes = require('./routes/sensor');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api', sensorRoutes);        // POST /api/sensor, GET /api/flats, GET /api/data


// Health check
app.get('/', (req, res) => {
  res.json({ status: 'AquaWatch backend is running' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
