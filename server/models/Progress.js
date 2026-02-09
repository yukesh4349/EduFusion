const mongoose = require('mongoose');

const ProgressSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    action: { type: String, required: true }, // e.g., "quiz_completed", "flashcard_created"
    xpGained: { type: Number, required: true },
    details: { type: String },
    date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Progress', ProgressSchema);
