// Daily Insights - Rotates based on date
const insights = [
    "Breaking down complex tasks into smaller, manageable chunks (chunking) improves memory retention by 40%.",
    "The Pomodoro Technique: Study for 25 minutes, then take a 5-minute break. This boosts focus and prevents burnout.",
    "Teaching what you've learned to someone else is one of the most effective ways to reinforce knowledge.",
    "Spaced repetition is proven to be more effective than cramming. Review material at increasing intervals for long-term retention.",
    "Your brain continues to process information during sleep. Get 7-8 hours of quality rest for better learning outcomes.",
    "Active recall - testing yourself without looking at notes - strengthens neural pathways more than passive review.",
    "Studies show that handwriting notes improves understanding and memory more than typing.",
    "The '2-Minute Rule': If a task takes less than 2 minutes, do it immediately. This prevents task accumulation and procrastination.",
    "Interleaving - mixing different topics while studying - leads to better long-term retention than blocking.",
    "Visualization techniques can improve memory recall by up to 65%. Create mental images of concepts you're learning.",
    "The Feynman Technique: Explain a concept in simple terms. If you can't, you don't fully understand it yet.",
    "Regular exercise increases BDNF (Brain-Derived Neurotrophic Factor), which enhances learning and memory.",
    "Mindfulness meditation for just 10 minutes daily can improve focus and reduce anxiety before exams.",
    "Your brain has a negativity bias. For every negative thought, consciously think of three positive learning achievements.",
    "Background music without lyrics (like classical or lo-fi) can improve concentration for many learners.",
    "The 'Zeigarnik Effect': Unfinished tasks occupy your mind. Schedule completion times to free mental space.",
    "Hydration matters: Even 2% dehydration can impair attention, memory, and cognitive performance.",
    "Learning a new skill activates multiple brain regions, creating stronger neural networks. Challenge yourself regularly!",
    "The 'Protégé Effect': When you expect to teach material, you'll learn it more deeply yourself.",
    "Mistakes are essential for learning. Your brain strengthens connections when correcting errors.",
    "Consistency beats intensity. 30 minutes of daily study outperforms occasional 3-hour cram sessions.",
    "The 'Goldilocks Rule': Choose challenges that are just right - not too easy, not too hard. This maintains motivation.",
    "Multitasking reduces productivity by up to 40%. Focus on one task at a time for better results.",
    "Retrieval practice (quizzing yourself) is more effective than re-reading for long-term learning.",
    "Your environment matters. A dedicated, organized study space signals to your brain it's time to learn.",
    "The 'Pareto Principle': Often, 20% of concepts account for 80% of exam questions. Identify and master these key topics.",
    "Curiosity activates the hippocampus, making you more likely to remember information. Ask 'why?' more often.",
    "Social learning accelerates understanding. Study groups provide diverse perspectives and accountability.",
    "Regular breaks aren't laziness - they're neuroscience. Your brain consolidates learning during rest periods.",
    "Growth mindset: Believing intelligence can be developed leads to greater achievement than believing it's fixed."
];

exports.getDailyInsight = async (req, res) => {
    try {
        // Get insight based on day of year to ensure daily rotation
        const now = new Date();
        const startOfYear = new Date(now.getFullYear(), 0, 0);
        const diff = now - startOfYear;
        const oneDay = 1000 * 60 * 60 * 24;
        const dayOfYear = Math.floor(diff / oneDay);

        const insightIndex = dayOfYear % insights.length;
        const insight = insights[insightIndex];

        res.json({ insight, date: now.toISOString().split('T')[0] });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};
