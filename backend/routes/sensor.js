const express = require('express');
const router = express.Router();
const { saveSensorData, getSensorData, getFlats } = require('../controllers/sensorController');

// POST /api/sensor
router.post('/sensor', saveSensorData);

// GET /api/data  — raw dump of all sensor nodes
router.get('/data', getSensorData);

// GET /api/flats — flat summaries shaped for the React FLATS array
router.get('/flats', getFlats);

module.exports = router;
