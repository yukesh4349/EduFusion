const Progress = require('../models/Progress');

exports.getProgress = async (req, res) => {
    try {
        const progress = await Progress.find({ userId: req.user.id }).sort({ date: -1 });
        res.json(progress);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

exports.logProgress = async (req, res) => {
    const { action, xpGained, details } = req.body;
    try {
        const newProgress = new Progress({
            userId: req.user.id,
            action,
            xpGained,
            details
        });
        await newProgress.save();
        res.json(newProgress);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};
