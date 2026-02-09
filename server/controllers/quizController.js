const QuizAttempt = require('../models/QuizAttempt');
const Progress = require('../models/Progress');
const User = require('../models/User');
const gemini = require('../services/gemini');

exports.generateQuiz = async (req, res) => {
    console.log('generateQuiz called');
    const { topic, difficulty, count } = req.body;
    try {
        console.log('Prompting Gemini...');
        const prompt = `Generate a ${difficulty} level quiz about "${topic}" with ${count} questions. 
    Return a JSON object with this structure:
    {
      "questions": [
        {
          "question": "Question text",
          "options": ["Option A", "Option B", "Option C", "Option D"],
          "answer": "Correct Option Text",
          "explanation": "Why this is correct"
        }
      ]
    }`;

        const quizData = await gemini.generateJSON(prompt);
        console.log('Quiz Data received');

        // Gamification: Award XP for generating a quiz
        const user = await User.findById(req.user.id);
        user.xp += 40;
        await user.save();

        // Log progress
        await Progress.create({
            userId: req.user.id,
            action: 'quiz_generated',
            xpGained: 40,
            details: `Generated quiz on ${topic}`
        });

        res.json(quizData);
    } catch (err) {
        console.error('Quiz Generation Error:', err);
        res.status(500).send('Server Error');
    }
};

exports.saveQuizResult = async (req, res) => {
    const { topic, score, total, details } = req.body;
    try {
        const attempt = new QuizAttempt({
            userId: req.user.id,
            topic,
            score,
            total,
            details
        });
        await attempt.save();

        // Gamification: Award XP for completing quiz
        const user = await User.findById(req.user.id);
        const xpGained = 60 + (score === total ? 50 : 0); // Bonus for perfect score
        user.xp += xpGained;

        // Check for achievements
        if (!user.achievements.includes('First Quiz')) {
            user.achievements.push('First Quiz');
        }
        if (score === total && !user.achievements.includes('Perfect Score')) {
            user.achievements.push('Perfect Score');
        }

        await user.save();

        await Progress.create({
            userId: req.user.id,
            action: 'quiz_completed',
            xpGained: xpGained,
            details: `Scored ${score}/${total} on ${topic}`
        });

        res.json({ msg: 'Quiz saved', xpGained });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

exports.getHistory = async (req, res) => {
    try {
        const history = await QuizAttempt.find({ userId: req.user.id }).sort({ createdAt: -1 });
        res.json(history);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};
