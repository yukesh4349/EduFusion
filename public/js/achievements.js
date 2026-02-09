// Achievement Popup Functions

// Show achievement popup with details
function showAchievementPopup(title, status, description, icon) {
    const popup = document.getElementById('achievement-popup');
    const popupIcon = document.getElementById('popup-icon');
    const popupTitle = document.getElementById('popup-title');
    const popupStatus = document.getElementById('popup-status');
    const popupDescription = document.getElementById('popup-description');

    // Update content
    popupIcon.textContent = icon;
    popupTitle.textContent = title;
    popupStatus.textContent = status;
    popupDescription.textContent = description;

    // Update status styling
    popupStatus.className = 'popup-status ' + (status === 'Unlocked' ? 'unlocked' : 'locked');

    // Show popup with animation
    popup.classList.add('active');

    // Trigger confetti for unlocked achievements
    if (status === 'Unlocked') {
        createConfettiEffect();
    }
}

// Close achievement popup
function closeAchievementPopup() {
    const popup = document.getElementById('achievement-popup');
    popup.classList.remove('active');
}

// Close popup on Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeAchievementPopup();
    }
});

// Create confetti effect for achievement unlocks
function createConfettiEffect() {
    const colors = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#06b6d4'];
    const confettiCount = 40;

    for (let i = 0; i < confettiCount; i++) {
        setTimeout(() => {
            const confetti = document.createElement('div');
            confetti.className = 'confetti-particle';

            const color = colors[Math.floor(Math.random() * colors.length)];
            const startX = 50 + (Math.random() - 0.5) * 30; // Center spread
            const endX = startX + (Math.random() - 0.5) * 60;
            const duration = 2 + Math.random() * 1.5;

            confetti.style.cssText = `
                background: ${color};
                left: ${startX}%;
                top: -20px;
                opacity: 1;
                animation: confettiFall ${duration}s ease-out forwards;
                animation-delay: ${Math.random() * 0.3}s;
            `;

            document.body.appendChild(confetti);

            setTimeout(() => confetti.remove(), (duration + 0.5) * 1000);
        }, i * 30);
    }
}

// Unlock achievement with animation
function unlockAchievement(achievementId, title, description, icon) {
    const badge = document.querySelector(`[data-achievement="${achievementId}"]`);

    if (badge && badge.classList.contains('locked')) {
        // Remove locked state
        badge.classList.remove('locked');
        badge.classList.add('unlocked', 'just-unlocked');

        // Update icon
        badge.querySelector('.badge-icon').textContent = icon;

        // Remove lock overlay
        const lockOverlay = badge.querySelector('.lock-overlay');
        if (lockOverlay) {
            lockOverlay.remove();
        }

        // Add glow effect
        const glow = document.createElement('div');
        glow.className = 'badge-glow';
        badge.appendChild(glow);

        // Show popup notification
        setTimeout(() => {
            showAchievementPopup(title, 'Unlocked', description, icon);
        }, 400);

        // Remove 'just-unlocked' class after animation
        setTimeout(() => {
            badge.classList.remove('just-unlocked');
        }, 800);

        // Play sound effect (optional, requires audio file)
        // playAchievementSound();
    }
}

// Example: Unlock an achievement (can be called from gamification system)
// unlockAchievement('quiz-master', 'Quiz Master', 'Completed 10 quizzes! 🎉', '📝');

// Add CSS for confetti animation
const confettiStyle = document.createElement('style');
confettiStyle.textContent = `
    @keyframes confettiFall {
        0% {
            transform: translateY(0) rotate(0deg);
            opacity: 1;
        }
        100% {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
        }
    }
`;
document.head.appendChild(confettiStyle);

// Update level progress bar based on XP
function updateLevelProgress(currentXP, levelXP, nextLevelXP) {
    const currentLevel = document.getElementById('current-level');
    const nextLevel = document.getElementById('next-level');
    const progressFill = document.getElementById('xp-progress-fill');

    const level = Math.floor(currentXP / 100) + 1;
    const xpInLevel = currentXP % 100;
    const progress = (xpInLevel / 100) * 100;

    if (currentLevel) currentLevel.textContent = level;
    if (nextLevel) nextLevel.textContent = level + 1;
    if (progressFill) {
        progressFill.style.width = progress + '%';
    }
}

// Listen for XP gained events from gamification system
window.addEventListener('xp-gained', (event) => {
    const { total } = event.detail;
    updateLevelProgress(total);
});

// Initialize on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        // Initialize with user's current XP if available
        const userXP = parseInt(document.getElementById('stat-total-xp')?.textContent || '0');
        updateLevelProgress(userXP);
    });
} else {
    const userXP = parseInt(document.getElementById('stat-total-xp')?.textContent || '0');
    updateLevelProgress(userXP);
}
