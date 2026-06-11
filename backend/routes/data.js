const express = require('express');
const router = express.Router();
const { getSensorData } = require('../controllers/sensorController');

// GET /api/data
router.get('/', getSensorData);

module.exports = router;
