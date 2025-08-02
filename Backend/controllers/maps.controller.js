const mapsService = require('../services/maps.service');
const { validationResult } = require('express-validator');
module.exports.getCoordinates = async (req, res) => {
    const { address } = req.query;
    if (!address) {
        return res.status(400).json({ error: 'Address is required' });
    }

    try {
        const coordinates = await mapsService.getAddressCoordinates(address);
        return res.status(200).json(coordinates);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
}


module.exports.getDistanceTime = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        let { origin, destination } = req.query;
        // Only parse if the string looks like JSON, otherwise treat as address string
        if (typeof origin === 'string' && origin.trim().startsWith('{')) origin = JSON.parse(origin);
        if (typeof destination === 'string' && destination.trim().startsWith('{')) destination = JSON.parse(destination);
        // If origin/destination are still strings, get coordinates first
        if (typeof origin === 'string' || typeof destination === 'string') {
            if (!origin || !destination) {
                return res.status(400).json({ error: 'Origin and destination are required' });
            }
            // Use mapsService to get coordinates from address
            origin = await mapsService.getAddressCoordinates(origin);
            destination = await mapsService.getAddressCoordinates(destination);
        }
        // Validate coordinates
        if (!origin || !origin.ltd || !origin.lng || !destination || !destination.ltd || !destination.lng) {
            return res.status(400).json({ error: 'Origin and destination must have ltd and lng properties' });
        }
        const distanceTime = await mapsService.getDistanceTime(origin, destination);
        res.status(200).json(distanceTime);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message || 'Internal server error' });
    }
};

module.exports.getAutoCompleteSuggestions = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { input } = req.query;

        if (!input || input.trim().length < 2) {
            return res.status(400).json({ message: "Input must be at least 2 characters" });
        }

        const suggestions = await mapsService.getAutoCompleteSuggestions(input);
        res.status(200).json(suggestions);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: err.message || "Internal Server Error" });
    }
};
