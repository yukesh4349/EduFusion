const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    xp: { type: Number, default: 0 },
    level: { type: Number, default: 1 },
    streak: { type: Number, default: 0 },
    lastLogin: { type: Date, default: Date.now },
    achievements: [{ type: String }], // Array of achievement IDs or names
    profilePicture: { type: String, default: '' }, // New field for profile image
    educationProfile: {
        type: { type: String, enum: ['School', 'College'], default: null },
        details: {
            standard: { type: String, default: '' }, // For School (Class 1-12)
            board: { type: String, default: '' },    // For School (CBSE, etc.)
            major: { type: String, default: '' },    // For College
            year: { type: String, default: '' }      // For College
        }
    },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', UserSchema);
