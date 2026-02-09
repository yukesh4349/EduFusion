const StudyPlan = require('../models/StudyPlan');
const Progress = require('../models/Progress');
const User = require('../models/User');
const gemini = require('../services/gemini');

exports.generateStudyPlan = async (req, res) => {
    const { days, subjects } = req.body;
    try {
        const prompt = `Create a ${days}-day study plan for the following subjects: ${subjects}.
    Return a JSON object where keys are "Day 1", "Day 2", etc., and values are arrays of tasks/topics to cover.
    Example:
    {
      "Day 1": ["Topic A - 1 hour", "Topic B - 30 mins"],
      "Day 2": ["Topic C - 1 hour"]
    }`;

        const planData = await gemini.generateJSON(prompt);

        const studyPlan = new StudyPlan({
            userId: req.user.id,
            days,
            subjects,
            plan: planData
        });
        await studyPlan.save();

        // Gamification
        const user = await User.findById(req.user.id);
        user.xp += 30;
        await user.save();

        await Progress.create({
            userId: req.user.id,
            action: 'studyplan_created',
            xpGained: 30,
            details: `Created ${days}-day study plan`
        });

        res.json({ studyPlan, xpGained: 30 });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};
