const { db } = require('../config/firebase');

const saveSensorData = async (req, res) => {
  const { sensor_id, level_cm, flow_rate, status, timestamp } = req.body;

  // Validate required fields
  if (!sensor_id || level_cm === undefined || !status) {
    return res.status(400).json({
      success: false,
      message: 'Missing required fields: sensor_id, level_cm, and status are required.',
    });
  }

  try {
    const payload = {
      sensor_id,
      level_cm,
      flow_rate: flow_rate ?? null,
      status,
      device_timestamp: timestamp ?? null,
      server_timestamp: Date.now(),
    };

    // Push to sensors/{sensor_id}/readings/{auto-id}
    const ref = db.ref(`sensors/${sensor_id}/readings`);
    await ref.push(payload);

    return res.status(200).json({
      success: true,
      message: 'Data saved',
    });
  } catch (error) {
    console.error('Firebase write error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error. Failed to save data.',
    });
  }
};

const getSensorData = async (req, res) => {
  try {
    const ref = db.ref('sensors');
    const snapshot = await ref.once('value');
    const data = snapshot.val();

    return res.status(200).json({
      success: true,
      data: data || {},
    });
  } catch (error) {
    console.error('Firebase read error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error. Failed to retrieve data.',
    });
  }
};

module.exports = { saveSensorData, getSensorData };

