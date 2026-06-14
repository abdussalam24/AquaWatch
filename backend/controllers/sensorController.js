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

    // --- 1. Read current meta ---
    const metaSnap = await metaRef.once('value');
    const meta = metaSnap.val() || {};
    const current_total = meta.total_litres ?? 0;

    // --- 2. Compute delta using the same formula the ESP32 uses ---
    // ESP32 sends every 5 s and accumulates: totalL += flow_rate * (5/60)
    // We mirror that exactly so Firebase always stays in sync with the blue dashboard.
    const INTERVAL_MINUTES = 5 / 60; // 5-second cycle expressed in minutes
    const litres_added = flow_rate * INTERVAL_MINUTES;
    const new_total = current_total + litres_added;

    // --- 3. Push raw reading ---
    const readingPayload = {
      flow_rate,
      status,
      timestamp: timestamp ?? null,
      server_timestamp: server_timestamp,
    };
    await db.ref(`sensors/${sensor_id}/readings`).push(readingPayload);

    // --- 4. Update meta ---
    await metaRef.update({
      total_litres: new_total,
      last_timestamp: server_timestamp,
    });

    // --- 5. Update daily usage log ---
    const today = new Date().toISOString().split('T')[0];
    const dailyRef = db.ref(`sensors/${sensor_id}/daily/${today}`);
    const dailySnap = await dailyRef.once('value');
    const currentDaily = dailySnap.val() ?? 0;
    await dailyRef.set(currentDaily + litres_added);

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
  { id: 4, label: 'Flat 4', sensor_id: 'flat_4', residents: 3, quota: 500 },
];

const getFlats = async (req, res) => {
  try {
    const results = await Promise.all(
      FLAT_CONFIG.map(async (flat) => {
        // Safe defaults — returned whenever Firebase read fails or data is missing
        const safeDefault = {
          id: flat.id,
          label: flat.label,
          sensor_id: flat.sensor_id,
          residents: flat.residents,
          quota: flat.quota,
          used: 0,
          flow_rate: 0,
          status: 'Inactive',
        };

        try {
          const snap = await db.ref(`sensors/${flat.sensor_id}`).once('value');
          const sensorData = snap.val();

          // Entire sensor node missing → flat never used or fully reset
          if (!sensorData) return safeDefault;

          // --- total_litres from meta (default 0) ---
          const used = sensorData.meta?.total_litres ?? 0;

          // --- latest reading ---
          const readings = sensorData.readings;
          if (!readings || typeof readings !== 'object') {
            return { ...safeDefault, used };
          }

          let latestTs = -Infinity;
          let latestReading = null;
          Object.values(readings).forEach((entry) => {
            if (!entry || typeof entry !== 'object') return;
            const ts = entry.server_timestamp ?? entry.timestamp ?? 0;
            if (ts > latestTs) {
              latestTs = ts;
              latestReading = entry;
            }
          });

          return {
            id: flat.id,
            label: flat.label,
            sensor_id: flat.sensor_id,
            residents: flat.residents,
            quota: flat.quota,
            used,
            flow_rate: latestReading?.flow_rate ?? 0,
            status: latestReading?.status ?? 'Inactive',
          };
        } catch (flatErr) {
          console.error(`Firebase read error for ${flat.sensor_id}:`, flatErr);
          return safeDefault;
        }
      })
    );

    return res.status(200).json(results);
  } catch (error) {
    // Outer catch — still return a valid array so frontend never crashes
    console.error('getFlats unexpected error:', error);
    return res.status(200).json(
      FLAT_CONFIG.map(flat => ({
        id: flat.id, label: flat.label, sensor_id: flat.sensor_id,
        residents: flat.residents, quota: flat.quota,
        used: 0, flow_rate: 0, status: 'Inactive',
      }))
    );
  }
};

const getDailyData = async (req, res) => {
  try {
    // Build the last 7 date strings: ["2026-06-08", ..., "2026-06-14"]
    const dates = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return d.toISOString().split('T')[0];
    });

    const sensorIds = ['flat_1', 'flat_2', 'flat_3', 'flat_4'];

    const result = {};
    await Promise.all(
      sensorIds.map(async (sensor_id) => {
        const snap = await db.ref(`sensors/${sensor_id}/daily`).once('value');
        const allDays = snap.val() || {};
        // Only return the last 7 days
        result[sensor_id] = {};
        dates.forEach(date => {
          result[sensor_id][date] = allDays[date] ?? 0;
        });
      })
    );

    return res.status(200).json(result);
  } catch (error) {
    console.error('Firebase daily read error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error. Failed to retrieve daily data.',
    });
  }
};

const FLAT_SENSOR_IDS = ['flat_1', 'flat_2', 'flat_3', 'flat_4'];

const resetAllFlats = async (req, res) => {
  const { resetBy = 'manual' } = req.body || {};
  const resetAt = Date.now();

  try {
    await Promise.all(
      FLAT_SENSOR_IDS.map(async (sensor_id) => {
        // 1. Delete all readings
        await db.ref(`sensors/${sensor_id}/readings`).set(null);
        // 2. Delete daily usage log (chart data)
        await db.ref(`sensors/${sensor_id}/daily`).set(null);
        // 3. Reset meta fields
        await db.ref(`sensors/${sensor_id}/meta`).update({
          total_litres: 0,
          last_timestamp: null,
          last_reset: resetAt,
        });
      })
    );

    return res.status(200).json({
      success: true,
      message: 'All data cleared',
      resetBy,
      resetAt,
    });
  } catch (error) {
    console.error('Firebase reset error:', error);
    return res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

module.exports = { saveSensorData, getSensorData, getFlats, getDailyData, resetAllFlats };
