// backend/src/routes/trackingRoutes.js
const express = require('express');
const router = express.Router();

// Simulated In-Memory DB for live coordinates
const activeTracking = new Map();

// POST /api/tracking/update
router.post('/update', (req, res) => {
    const { shipmentId, latitude, longitude } = req.body;
    if (!shipmentId || !latitude || !longitude) {
        return res.status(400).json({ error: 'Missing coordinates or ID' });
    }
    
    activeTracking.set(shipmentId, {
        latitude,
        longitude,
        lastUpdated: new Date()
    });
    
    res.json({ success: true });
});

// GET /api/tracking/:id
router.get('/:id', (req, res) => {
    const coords = activeTracking.get(req.params.id);
    if (!coords) {
        return res.status(404).json({ error: 'Tracking not active' });
    }
    res.json(coords);
});

module.exports = router;
