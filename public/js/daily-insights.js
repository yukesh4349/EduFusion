// Daily Insights - Rotating educational tips
const dailyInsights = [
    "Breaking down complex tasks into smaller, manageable chunks improves memory retention by 40%.",
    "The Pomodoro Technique: Study for 25 minutes, break for 5. This boosts focus and prevents burnout.",
    "Teaching what you've learned to someone else is one of the most effective ways to solidify knowledge.",
    "Sleep is crucial for memory consolidation. Aim for 7-8 hours to maximize your learning potential.",
    "Active recall (testing yourself) is 50% more effective than passive review for long-term retention.",
    "The best time to review material is right before you're about to forget it - that's spaced repetition!",
    "Handwriting notes activates more areas of the brain than typing, leading to better comprehension.",
    "Exercise increases blood flow to the brain, improving concentration and memory by up to 20%.",
    "Learning in different locations helps create stronger, more diverse memory associations.",
    "Mistakes are essential for learning - your brain learns more from errors than from getting things right.",
    "The '20-20-20 rule': Every 20 minutes, look at something 20 feet away for 20 seconds to reduce eye strain.",
    "Chunking information into groups of 3-4 items makes it easier to remember complex concepts.",
    "Background music without lyrics can improve focus for some learners - experiment to find what works for you.",
    "Visualizing concepts and creating mental images can improve recall by up to 65%.",
    "The 'Feynman Technique': Learn by explaining concepts in simple terms as if teaching a child.",
    "Interleaving (mixing different topics) during study sessions enhances problem-solving skills.",
    "Your brain needs glucose to function - eat healthy snacks while studying for sustained energy.",
    "Standing or walking while reviewing material can increase information retention and creativity.",
    "The first and last 10 minutes of a study session have the highest retention rates - use them wisely!",
    "Elaborative interrogation: Ask yourself 'why?' and 'how?' questions to deepen understanding.",
    "Study groups work best when everyone comes prepared - teaching peers reinforces your own knowledge.",
    "Mind mapping helps visualize connections between concepts, making complex topics easier to grasp.",
    "Multitasking reduces productivity by 40% - focus on one subject at a time for better results.",
    "The 'testing effect': Frequent self-testing is more beneficial than re-reading notes multiple times.",
    "Hydration is key - even mild dehydration can impair concentration and cognitive function.",
    "Color-coding notes activates visual memory and helps organize information hierarchically.",
    "The 80/20 rule: 80% of your results come from 20% of your efforts - identify high-impact study activities.",
    "Short study sessions (30-45 min) with breaks are more effective than marathon cramming sessions.",
    "Relating new information to what you already know creates stronger neural pathways.",
    "Morning study is ideal for learning new concepts; evening review helps with consolidation.",
    "Self-explanation while learning forces deeper processing and reveals gaps in understanding.",
    "Positive self-talk and growth mindset significantly improve learning outcomes and motivation.",
    "Practice tests under exam conditions reduce anxiety and improve actual test performance.",
    "The 'generation effect': Creating your own examples enhances understanding better than reading provided ones.",
    "Ambient noise (like café sounds) can boost creativity and focus for some types of learning tasks."
];

// Function to get daily insight
function getDailyInsight() {
    const today = new Date().toDateString();
    const savedDate = localStorage.getItem('dailyInsightDate');
    let insightIndex = parseInt(localStorage.getItem('dailyInsightIndex') || '0');

    // Change insight daily
    if (savedDate !== today) {
        insightIndex = Math.floor(Math.random() * dailyInsights.length);
        localStorage.setItem('dailyInsightDate', today);
        localStorage.setItem('dailyInsightIndex', insightIndex.toString());
    }

    return dailyInsights[insightIndex];
}

// Update daily insight on page load
function updateDailyInsight() {
    const insightElement = document.getElementById('daily-insight-text');
    if (insightElement) {
        insightElement.textContent = `"${getDailyInsight()}"`;
    }
}

// Initialize
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', updateDailyInsight);
} else {
    updateDailyInsight();
}
