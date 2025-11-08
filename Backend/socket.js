const jwt = require('jsonwebtoken');
const userModel = require('./models/user.model');
const captainModel = require('./models/captain.model');

let io;

module.exports = {
    initializeSocket: (server) => {
        io = require('socket.io')(server, {
            cors: { origin: "*" }
        });

        // AUTH MIDDLEWARE
        io.use(async (socket, next) => {
            try {
                const token = socket.handshake.auth?.token;
                if (!token) return next(new Error("NO_TOKEN"));

                const decoded = jwt.verify(token, process.env.JWT_SECRET);

                // Identify user type
                const user = await userModel.findById(decoded._id);
                const captain = await captainModel.findById(decoded._id);

                if (user) socket.user = user;
                if (captain) socket.captain = captain;

                next();
            } catch (err) {
                console.log("AUTH ERROR:", err.message);
                next(new Error("AUTH_FAILED"));
            }
        });

        // ✅ ON CONNECTION
        io.on('connection', (socket) => {
            console.log("✅ Client connected:", socket.id);

            // ✅ USER CONNECTED
            if (socket.user) {
                socket.join(`user_${socket.user._id}`);
                console.log("✅ USER authenticated:", socket.user.fullname.firstname);
                
                // ✅ Update user socketId
                userModel.findByIdAndUpdate(socket.user._id, { socketId: socket.id }).catch(err => {
                    console.log("❌ Failed to update user socketId:", err.message);
                });
            }

            // ✅ CAPTAIN CONNECTED
            if (socket.captain) {
                socket.join(`captain_${socket.captain._id}`);
                console.log("✅ CAPTAIN authenticated:", socket.captain.fullname.firstname);

                // ✅ LISTEN FOR LIVE LOCATION
                socket.on("update-location", async ({ lat, lng }) => {
                    try {
                        console.log(`📍 Captain ${socket.captain.fullname.firstname} location update:`, lat, lng);
                        
                        await captainModel.findByIdAndUpdate(
                            socket.captain._id,
                            {
                                location: {
                                    type: "Point",
                                    coordinates: [lng, lat] // IMPORTANT: lng, lat
                                },
                                status: "active",
                                socketId: socket.id
                            }
                        );

                        console.log("✅ Captain location updated successfully");
                    } catch (err) {
                        console.log("❌ Location update error:", err.message);
                    }
                });
            }

            socket.on("disconnect", () => {
                console.log("❌ Client disconnected:", socket.id);
            });
        });
    },

    getIO: () => io,
    
    sendMessageToSocketId: (socketId, messageObject) => {
        if (io) {
            io.to(socketId).emit(messageObject.event, messageObject.data);
        }
    }
};
