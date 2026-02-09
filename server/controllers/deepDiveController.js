const DeepDive = require('../models/DeepDive');
const Progress = require('../models/Progress');
const User = require('../models/User');
const gemini = require('../services/gemini');

exports.generateDeepDive = async (req, res) => {
    const { topic } = req.body;
    try {
        const prompt = `Create a comprehensive and extensive deep dive learning module for "${topic}".
    Return a JSON object with 4 levels:
    {
      "beginner": { "title": "...", "content": "...", "keyPoints": [] },
      "intermediate": { "title": "...", "content": "...", "keyPoints": [] },
      "advanced": { "title": "...", "content": "...", "keyPoints": [] },
      "research": { "title": "...", "content": "...", "keyPoints": [] }
    }
    IMPORTANT INSTRUCTIONS:
    1. Content must be VERY DETAILED and EXTENSIVE (minimum 300-400 words per level).
    2. Explain concepts thoroughly with examples, analogies, and real-world applications.
    3. Use simple HTML tags like <p>, <strong>, <em>, <br> within the "content" string to structure the text into readable paragraphs.
    4. Provide at least 5-7 detailed key points per level.
    5. Ensure the tone is educational, engaging, and professional.`;

        const content = await gemini.generateJSON(prompt);

        const deepDive = new DeepDive({
            userId: req.user.id,
            topic,
            content
        });
        await deepDive.save();

        // Gamification
        const user = await User.findById(req.user.id);
        user.xp += 50;
        if (!user.achievements.includes('Deep Dive Explorer')) {
            user.achievements.push('Deep Dive Explorer');
        }
        await user.save();

        await Progress.create({
            userId: req.user.id,
            action: 'deepdive_generated',
            xpGained: 50,
            details: `Deep dive into ${topic}`
        });

        res.json({ deepDive, xpGained: 50 });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};
