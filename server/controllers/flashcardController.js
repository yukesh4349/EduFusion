const Flashcard = require('../models/Flashcard');
const Progress = require('../models/Progress');
const User = require('../models/User');
const gemini = require('../services/gemini');

exports.generateFlashcards = async (req, res) => {
    const { topic, count = 5 } = req.body;
    try {
        const prompt = `Generate ${count} flashcards for the topic "${topic}".
    Return a JSON array of objects:
    [
      { "front": "Question or Term", "back": "Answer or Definition" }
    ]`;

        const cardsData = await gemini.generateJSON(prompt);

        const savedCards = [];
        for (const card of cardsData) {
            const newCard = new Flashcard({
                userId: req.user.id,
                topic,
                front: card.front,
                back: card.back
            });
            await newCard.save();
            savedCards.push(newCard);
        }

        // Gamification
        const user = await User.findById(req.user.id);
        user.xp += 20;
        if (savedCards.length >= 100 && !user.achievements.includes('100 Flashcards')) {
            user.achievements.push('100 Flashcards');
        }
        await user.save();

        await Progress.create({
            userId: req.user.id,
            action: 'flashcards_generated',
            xpGained: 20,
            details: `Generated ${savedCards.length} flashcards for ${topic}`
        });

        res.json({ flashcards: savedCards, xpGained: 20 });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

exports.getFlashcards = async (req, res) => {
    try {
        const cards = await Flashcard.find({ userId: req.user.id }).sort({ createdAt: -1 });
        res.json(cards);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};
