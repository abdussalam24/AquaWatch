const express = require('express');
const router = express.Router();
const { saveSensorData } = require('../controllers/sensorController');

// POST /api/sensor
router.post('/', saveSensorData);

module.exports = router;
