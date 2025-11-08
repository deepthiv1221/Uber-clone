const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const captainSchema = new mongoose.Schema({
    fullname: {
        firstname: {
            type: String,
            required: true,
            minlength: 2
        },
        lastname: {
            type: String,
            required: true,
            minlength: 1
        }
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true
    },

    password: {
        type: String,
        required: true,
        select: false
    },

    socketId: {
        type: String,
        default: ""
    },

    status: {
        type: String,
        enum: ['active', 'inactive'],
        default: 'inactive'
    },

    vehicle: {
        color: {
            type: String,
            required: true
        },
        plate: {
            type: String,
            required: true
        },
        capacity: {
            type: Number,
            required: true
        },
        vehicleType: {
            type: String,
            required: true,
            enum: ['car', 'motorcycle', 'auto']
        }
    },

    location: {
        type: {
            type: String,
            enum: ['Point'],
            default: 'Point'
        },
        coordinates: {
            type: [Number],      // [lng, lat]
            default: [0, 0]
        }
    }
});

// ✅ GEO index
captainSchema.index({ location: "2dsphere" });

// ✅ Hash password
captainSchema.statics.hashPassword = async function (password) {
    return bcrypt.hash(password, 10);
};

// ✅ Compare password
captainSchema.methods.comparePassword = async function (password) {
    return bcrypt.compare(password, this.password);
};

// ✅ Generate token
captainSchema.methods.generateAuthToken = function () {
    return jwt.sign(
        { _id: this._id },
        process.env.JWT_SECRET,
        { expiresIn: "24h" }
    );
};

module.exports = mongoose.model("captain", captainSchema);
