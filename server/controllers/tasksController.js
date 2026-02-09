const User = require('../models/User');

// Get upcoming tasks based on user activity
exports.getUpcomingTasks = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        // Generate dynamic tasks based on user's recent activity
        const tasks = [];

        // Task 1: Based on recent quiz performance
        if (user.quizzesTaken && user.quizzesTaken.length > 0) {
            tasks.push({
                id: 1,
                icon: 'book-open',
                title: 'Review Recent Quiz Topics',
                description: 'Strengthen your understanding of recent quiz subjects',
                color: 'primary',
                action: 'quiz.html'
            });
        }

        // Task 2: Daily streak motivator
        const streak = user.streak || 0;
        if (streak > 0) {
            tasks.push({
                id: 2,
                icon: 'flame',
                title: `Maintain ${streak} Day Streak`,
                description: 'Complete any learning activity today',
                color: 'accent',
                action: 'studyplan.html'
            });
        } else {
            tasks.push({
                id: 2,
                icon: 'target',
                title: 'Start Your Learning Streak',
                description: 'Begin your journey with a simple quiz',
                color: 'secondary',
                action: 'quiz.html'
            });
        }

        // Task 3: Based on education profile
        if (user.educationProfile && user.educationProfile.type) {
            const subject = user.educationProfile.type === 'School'
                ? 'Mathematics'
                : user.educationProfile.major || 'your subject';

            tasks.push({
                id: 3,
                icon: 'network',
                title: `Explore ${subject} Concepts`,
                description: 'Create a mind map to visualize connections',
                color: 'secondary',
                action: 'mindmap.html'
            });
        }

        // Task 4: XP-based recommendation
        const level = user.level || 1;
        if (level < 5) {
            tasks.push({
                id: 4,
                icon: 'zap',
                title: 'Level Up Challenge',
                description: `${500 - (user.xp % 500)} XP to next level`,
                color: 'primary',
                action: 'deepdive.html'
            });
        }

        // Task 5: Time-based (study plan)
        const hour = new Date().getHours();
        if (hour >= 6 && hour < 12) {
            tasks.push({
                id: 5,
                icon: 'calendar',
                title: 'Morning Study Session',
                description: 'Plan your day with a structured study schedule',
                color: 'accent',
                action: 'studyplan.html'
            });
        } else if (hour >= 18 && hour < 22) {
            tasks.push({
                id: 5,
                icon: 'moon',
                title: 'Evening Review',
                description: 'Review what you learned today',
                color: 'secondary',
                action: 'flashcards.html'
            });
        }

        res.json({ tasks: tasks.slice(0, 3) }); // Return top 3 tasks
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

// Mark task as completed
exports.completeTask = async (req, res) => {
    try {
        const { taskId } = req.body;
        const user = await User.findById(req.user.id);

        // Award XP for completing task
        user.xp += 10;
        user.level = Math.floor(user.xp / 500) + 1;

        await user.save();

        res.json({
            success: true,
            xpGained: 10,
            newXP: user.xp,
            newLevel: user.level
        });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};
