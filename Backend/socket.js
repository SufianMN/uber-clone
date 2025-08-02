const { Server } = require('socket.io');
const userModel = require('./models/user.model');
const captainModel = require('./models/Captain.model');

let io = null;

/**
 * Initializes the Socket.IO server and attaches it to the provided HTTP server.
 * @param {http.Server} server - The HTTP server instance.
 */
function initializeSocket(server) {
    io = new Server(server, {
        cors: {
            origin: '*',
            methods: ['GET', 'POST']
        }
    });

    io.on('connection', (socket) => {
        console.log(`✅ Socket connected: ${socket.id}`);

        socket.on('join', async (data) => {
            const { userId, userType } = data;
            try {
                if (userType === 'user') {
                    await userModel.findByIdAndUpdate(userId, { socketId: socket.id });
                    console.log(`👤 User ${userId} joined with socket ${socket.id}`);
                } else if (userType === 'captain') {
                    await captainModel.findByIdAndUpdate(userId, { socketId: socket.id });
                    console.log(`🧢 Captain ${userId} joined with socket ${socket.id}`);
                }
                socket.emit('join-success', { message: 'Socket join successful' });
            } catch (err) {
                console.error('❌ Error during join:', err.message);
                socket.emit('join-error', { message: 'Failed to join socket server' });
            }
        });

        socket.on('update-location-captain', async (data) => {
            const { userId, location } = data;

            if (!location || !location.ltd || !location.lng) {
                return socket.emit('error', { message: 'Invalid location' });
            }

            try {
                await captainModel.findByIdAndUpdate(userId, {
                    location: {
                        ltd: location.ltd,
                        lng: location.lng
                    }
                });
                console.log(`📍 Location updated for captain ${userId}`);
            } catch (err) {
                console.error('❌ Error updating location:', err.message);
            }
        });

        socket.on('ride-created', async (data) => {
            const { captainId, rideDetails } = data;

            try {
                const captain = await captainModel.findById(captainId);
                if (captain && captain.socketId) {
                    io.to(captain.socketId).emit('new-ride-request', rideDetails);
                    console.log(`🚖 Ride request sent to captain ${captainId}`);
                    socket.emit('ride-notified', { status: 'success' });
                } else {
                    console.log(`⚠️ Captain not found or offline: ${captainId}`);
                    socket.emit('ride-notified', { status: 'failed', reason: 'Captain offline or not found' });
                }
            } catch (err) {
                console.error('❌ Error notifying captain:', err.message);
                socket.emit('ride-notified', { status: 'error', message: err.message });
            }
        });

        socket.on('disconnect', (reason) => {
            console.log(`🔌 Socket disconnected: ${socket.id}, Reason: ${reason}`);
        });
    });
}

/**
 * Sends a message to a specific socket ID.
 * @param {string} socketId - The socket ID to send the message to.
 * @param {Object} messageObject - Contains event and data fields.
 */
const sendMessageToSocketId = (socketId, messageObject) => {
    if (io) {
        io.to(socketId).emit(messageObject.event, messageObject.data);
    } else {
        console.log('⚠️ Socket.io not initialized.');
    }
};

module.exports = {
    initializeSocket,
    sendMessageToSocketId
};
