const mongoose = require('mongoose');

const MindmapSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    topic: { type: String, required: true },
    data: { type: Object, required: true }, // Stores nodes and edges for Cytoscape
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Mindmap', MindmapSchema);
