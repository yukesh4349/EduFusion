const mongoose = require('mongoose');

const BookResourceSchema = new mongoose.Schema({
    title: { type: String, required: true },
    author: { type: String },
    subject: { type: String, required: true },
    level: { type: String }, // e.g., "Class 10", "Engineering"
    toc: [{ type: String }], // Table of Contents / Chapters
    sourceUrl: { type: String },
    scrapedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('BookResource', BookResourceSchema);
