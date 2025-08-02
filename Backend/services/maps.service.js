const axios = require('axios');
const captainModel = require('../models/Captain.model')
module.exports.getAddressCoordinates = async (address) => {
    const mapboxToken = process.env.MAPBOX_API_KEY;
    if (!mapboxToken) throw new Error('Mapbox API key not set');
    const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(address)}.json?access_token=${mapboxToken}`;
    try {
        console.log('Fetching coordinates for address:', address); // <-- Add this
        const response = await axios.get(url);
        const features = response.data.features;
        console.log('Mapbox geocode response:', features); // <-- Add this
        if (features && features.length > 0) {
            const [lng, ltd] = features[0].center;
            return { ltd, lng };
        } else {
            throw new Error('No coordinates found for the given address');
        }
    } catch (error) {
        console.error('Error fetching coordinates:', error); // <-- Add this
        throw new Error('Error fetching coordinates: ' + error.message);
    }
};

module.exports.getDistanceTime = async(origin, destination) => {
    if (!origin || !destination) {
        throw new Error('Origin and destination are required');
    }
    const apiKey = process.env.MAPBOX_API_KEY;
    const coordinates = `${origin.lng},${origin.ltd};${destination.lng},${destination.ltd}`;
    const url = `https://api.mapbox.com/directions/v5/mapbox/driving/${coordinates}?access_token=${apiKey}&geometries=geojson`;
    try {
        console.log('Fetching distance for:', origin, destination); // <-- Add this
        const response = await axios.get(url);
        const route = response.data.routes && response.data.routes[0];
        console.log('Mapbox directions response:', response.data.routes); // <-- Add this
        if (route) {
            return {
                distance: route.distance,
                duration: route.duration
            };
        } else {
            throw new Error('No route found');
        }
    } catch (error) {
        console.error('Error fetching distance/time:', error); // <-- Add this
        throw new Error('Error fetching distance/time: ' + error.message);
    }
};

module.exports.getAutoCompleteSuggestions = async (input) => {
    if (!input || input.trim().length < 2) {
        throw new Error('Query must be at least 2 characters long');
    }

    const apiKey = process.env.MAPBOX_API_KEY;
    const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(input)}.json?access_token=${apiKey}&autocomplete=true&limit=5`;

    try {
        const response = await axios.get(url);
        const suggestions = response.data.features.map(feature => ({
            place_name: feature.place_name,
            coordinates: feature.center,
        }));
        return suggestions;
    } catch (error) {
        throw new Error('Error fetching autocomplete suggestions: ' + error.message);
    }
};



module.exports.getCaptainsInTheRadius = async (ltd,lng,radius) => {
    const captains = await captainModel.find({
        location:{
            $geoWithin:{
                $centerSphere: [[ltd,lng],radius/6371]
            }
        }
    })
    return captains;
}