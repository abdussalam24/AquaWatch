const express = require('express');
const router = express.Router();
const { saveSensorData, getSensorData, getFlats, getDailyData, resetAllFlats } = require('../controllers/sensorController');

// POST /api/sensor
router.post('/sensor', saveSensorData);

// GET /api/data  — raw dump of all sensor nodes
router.get('/data', getSensorData);

// GET /api/flats — flat summaries shaped for the React FLATS array
router.get('/flats', getFlats);

// GET /api/daily — last 7 days of usage per flat sensor
router.get('/daily', getDailyData);

// POST /api/reset — zero out all flat usage data
router.post('/reset', resetAllFlats);

module.exports = router;
