const mongoose = require('mongoose');

const DeepDiveSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    topic: { type: String, required: true },
    content: { type: Object, required: true }, // Structured content (beginner, intermediate, etc.)
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('DeepDive', DeepDiveSchema);
