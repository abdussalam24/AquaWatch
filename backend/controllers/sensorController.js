const { db } = require('../config/firebase');

const saveSensorData = async (req, res) => {
  const { sensor_id, flow_rate, status, timestamp } = req.body;

  // Validate required fields
  if (!sensor_id || flow_rate === undefined || !status) {
    return res.status(400).json({
      success: false,
      message: 'Missing required fields: sensor_id, flow_rate, and status are required.',
    });
  }

  try {
    const server_timestamp = Date.now();
    const metaRef = db.ref(`sensors/${sensor_id}/meta`);

    // --- 1. Read meta (last_timestamp + total_litres) ---
    const metaSnap = await metaRef.once('value');
    const meta = metaSnap.val() || {};
    const last_timestamp = meta.last_timestamp ?? null;
    const current_total  = meta.total_litres   ?? 0;

    // --- 2. Calculate litres consumed since last reading ---
    let litres_added = 0;
    if (last_timestamp !== null) {
      const time_diff_minutes = (server_timestamp - last_timestamp) / 60000;
      litres_added = flow_rate * time_diff_minutes;
    }

    const new_total = current_total + litres_added;

    // --- 3. Push raw reading ---
    const readingPayload = {
      flow_rate,
      status,
      timestamp:        timestamp        ?? null,
      server_timestamp: server_timestamp,
    };
    await db.ref(`sensors/${sensor_id}/readings`).push(readingPayload);

    // --- 4. Update meta ---
    await metaRef.update({
      total_litres:   new_total,
      last_timestamp: server_timestamp,
    });

    return res.status(200).json({ success: true });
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

// Hardcoded flat config — residents & quota don't come from sensors
const FLAT_CONFIG = [
  { id: 1, label: 'Flat 1', sensor_id: 'flat_1', residents: 4, quota: 500 },
  { id: 2, label: 'Flat 2', sensor_id: 'flat_2', residents: 2, quota: 500 },
  { id: 3, label: 'Flat 3', sensor_id: 'flat_3', residents: 5, quota: 500 },
];

const getFlats = async (req, res) => {
  try {
    const results = await Promise.all(
      FLAT_CONFIG.map(async (flat) => {
        const sensorRef = db.ref(`sensors/${flat.sensor_id}`);
        const snap = await sensorRef.once('value');
        const sensorData = snap.val() || {};

        // --- total_litres from meta ---
        const used = sensorData.meta?.total_litres ?? 0;

        // --- latest reading: find entry with highest server_timestamp ---
        let flow_rate = 0;
        let status = 'Inactive';

        const readings = sensorData.readings;
        if (readings) {
          let latestTs = -Infinity;
          let latestReading = null;

          Object.values(readings).forEach((entry) => {
            const ts = entry.server_timestamp ?? entry.timestamp ?? 0;
            if (ts > latestTs) {
              latestTs = ts;
              latestReading = entry;
            }
          });

          if (latestReading) {
            flow_rate = latestReading.flow_rate ?? 0;
            status    = latestReading.status    ?? 'Inactive';
          }
        }

        return {
          id:        flat.id,
          label:     flat.label,
          sensor_id: flat.sensor_id,
          residents: flat.residents,
          quota:     flat.quota,
          used,
          flow_rate,
          status,
        };
      })
    );

    return res.status(200).json(results);
  } catch (error) {
    console.error('Firebase read error (getFlats):', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error. Failed to retrieve flat data.',
    });
  }
};

module.exports = { saveSensorData, getSensorData, getFlats };
