const socketIo = require('socket.io');
const userModel = require('./models/user.model');
const captainModel = require('./models/captain.model');

let io;

function initializeSocket(server) {
    io = socketIo(server, {
        cors: {
            origin: '*',
            methods: [ 'GET', 'POST' ]
        }
    });

    io.on('connection', (socket) => {
        console.log(`Client connected: ${socket.id}`);


        socket.on('join', async (data) => {
            const { userId, userType } = data;
            
            console.log(`👤 ${userType} joining:`, userId, 'socketId:', socket.id);

            if (userType === 'user') {
                await userModel.findByIdAndUpdate(userId, { socketId: socket.id });
                console.log('✅ User socketId updated');
            } else if (userType === 'captain') {
                await captainModel.findByIdAndUpdate(userId, { socketId: socket.id });
                console.log('✅ Captain socketId updated');
            }
        });


        socket.on('update-location-captain', async (data) => {
            const { userId, location } = data;

            if (!location || !location.ltd || !location.lng) {
                return socket.emit('error', { message: 'Invalid location data' });
            }

            console.log(`📍 Captain ${userId} location:`, location.ltd, location.lng);

            await captainModel.findByIdAndUpdate(userId, {
                location: {
                    ltd: location.ltd,
                    lng: location.lng
                }
            });
            
            console.log('✅ Captain location updated in DB');
        });

        socket.on('disconnect', () => {
            console.log(`Client disconnected: ${socket.id}`);
        });
    });
}

const sendMessageToSocketId = (socketId, messageObject) => {

    console.log('📤 Sending message to socketId:', socketId);
    console.log('📦 Event:', messageObject.event);
    console.log('📦 Data:', messageObject.data);

    if (io) {
        io.to(socketId).emit(messageObject.event, messageObject.data);
        console.log('✅ Message sent successfully');
    } else {
        console.log('❌ Socket.io not initialized.');
    }
}

module.exports = { initializeSocket, sendMessageToSocketId };
