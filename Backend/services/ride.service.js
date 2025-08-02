const rideModel = require('../models/ride.model');
const mapsService = require('./maps.service')
const crypto = require('crypto');
const captainModel = require('../models/Captain.model')
function getOtp(num) {
    let otp = '';
    for (let i = 0; i < num; i++) {
        otp += crypto.randomInt(0, 10).toString();
    }
    return otp;
}

async function getFare(pickup, destination) {
    if (!pickup || !destination) {
        throw new Error('Pickup and destination are required');
    }

    // Convert addresses to coordinates if they are strings
    let pickupCoords = pickup;
    let destinationCoords = destination;

    if (typeof pickup === 'string') {
        pickupCoords = await mapsService.getAddressCoordinates(pickup);
    }
    if (typeof destination === 'string') {
        destinationCoords = await mapsService.getAddressCoordinates(destination);
    }

    const distanceTime = await mapsService.getDistanceTime(pickupCoords, destinationCoords);

    if (!distanceTime || typeof distanceTime.distance !== 'number') {
        throw new Error('Could not calculate distance');
    }

    const distanceKm = distanceTime.distance / 1000; // meters to km
    let fares = {
        car: Math.max(40 + distanceKm * 12, 50),
        motorcycle: Math.max(20 + distanceKm * 7, 25),
        auto: Math.max(25 + distanceKm * 9, 30)
    };
    fares = {
        car: Math.round(fares.car),
        motorcycle: Math.round(fares.motorcycle),
        auto: Math.round(fares.auto)
    };
    return fares;
}
module.exports.getFare = getFare;

module.exports.createRide = async ({user, pickup, destination, vehicleType}) => {
    if (!user || !pickup || !destination || !vehicleType) {
        throw new Error('All fields are required');
    }

    // Convert pickup/destination to coordinates if they are strings (addresses)
    if (typeof pickup === 'string') {
        pickup = await mapsService.getAddressCoordinates(pickup);
    }
    if (typeof destination === 'string') {
        destination = await mapsService.getAddressCoordinates(destination);
    }

    const fare = await getFare(pickup, destination);

    // Convert coordinates to string for DB
    const pickupStr = `${pickup.lat},${pickup.lng}`;
    const destinationStr = `${destination.lat},${destination.lng}`;

    const ride = await rideModel.create({
        user,
        pickup: pickupStr,
        destination: destinationStr,
        otp: getOtp(6),
        fare: fare[vehicleType],
        vehicleType
    });
    return ride;
}

module.exports.confirmRide = async ({
    rideId, captain
}) => {
    if (!rideId) {
        throw new Error('Ride id is required');
    }

    await rideModel.findOneAndUpdate({
        _id: rideId
    }, {
        status: 'accepted',
        captain: captain._id
    })

    const ride = await rideModel.findOne({
        _id: rideId
    }).populate('user').populate('captain').select('+otp');

    if (!ride) {
        throw new Error('Ride not found');
    }

    return ride;

}

module.exports.startRide = async ({ rideId, otp, captain }) => {
    if (!rideId || !otp) {
        throw new Error('Ride id and OTP are required');
    }

    const ride = await rideModel.findOne({
        _id: rideId
    }).populate('user').populate('captain').select('+otp');

    if (!ride) {
        throw new Error('Ride not found');
    }

    if (ride.status !== 'accepted') {
        throw new Error('Ride not accepted');
    }

    if (ride.otp !== otp) {
        throw new Error('Invalid OTP');
    }

    await rideModel.findOneAndUpdate({
        _id: rideId
    }, {
        status: 'ongoing'
    })

    return ride;
}

module.exports.endRide = async ({ rideId, captain }) => {
    if (!rideId) {
        throw new Error('Ride id is required');
    }

    const ride = await rideModel.findOne({
        _id: rideId,
        captain: captain._id
    }).populate('user').populate('captain').select('+otp');

    if (!ride) {
        throw new Error('Ride not found');
    }

    if (ride.status !== 'ongoing') {
        throw new Error('Ride not ongoing');
    }

    await rideModel.findOneAndUpdate({
        _id: rideId
    }, {
        status: 'completed'
    })

    return ride;
}


