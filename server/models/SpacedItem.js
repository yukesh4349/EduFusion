const mongoose = require('mongoose');

const SpacedItemSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    flashcardId: { type: mongoose.Schema.Types.ObjectId, ref: 'Flashcard', required: true },
    intervalDays: { type: Number, default: 1 },
    easeFactor: { type: Number, default: 2.5 },
    repetitions: { type: Number, default: 0 },
    nextReviewAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('SpacedItem', SpacedItemSchema);
