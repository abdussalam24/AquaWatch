// server.js - AquaWatch IoT Water Monitoring Backend
require('dotenv').config();

const express = require('express');
const cors = require('cors');

const sensorRoutes = require('./routes/sensor');
const dataRoutes = require('./routes/data');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/sensor', sensorRoutes);
app.use('/api/data', dataRoutes);


// Health check
app.get('/', (req, res) => {
  res.json({ status: 'AquaWatch backend is running' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
