// Gamification Logic for EduFusion Dashboard
// Handles achievement unlocks, XP animations, and level-up effects

class GamificationManager {
    constructor() {
        this.achievements = [];
        this.currentLevel = 1;
        this.currentXP = 0;
        this.animationQueue = [];
    }

    // Initialize gamification system
    static init() {
        if (!window.gamificationManager) {
            window.gamificationManager = new GamificationManager();
        }
        return window.gamificationManager;
    }

    // Award XP with animation
    awardXP(amount, reason = '') {
        this.currentXP += amount;
        this.showXPGainAnimation(amount, reason);

        // Award coins (1 coin per 10 XP)
        const coinsToAward = Math.floor(amount / 10);
        if (coinsToAward > 0 && window.avatarSystem) {
            window.avatarSystem.awardCoins(coinsToAward, reason);
        }

        // Check for level up
        const newLevel = this.calculateLevel(this.currentXP);
        if (newLevel > this.currentLevel) {
            this.levelUp(newLevel);
        }

        // Dispatch event for other components to listen
        window.dispatchEvent(new CustomEvent('xp-gained', {
            detail: { amount, total: this.currentXP, level: this.currentLevel }
        }));
    }

    // Calculate level from XP (100 XP per level, increasing by 50 each level)
    calculateLevel(xp) {
        let level = 1;
        let xpRequired = 100;
        let totalXP = 0;

        while (totalXP + xpRequired <= xp) {
            totalXP += xpRequired;
            level++;
            xpRequired += 50; // Increase by 50 for next level
        }

        return level;
    }

    // Show animated XP gain notification
    showXPGainAnimation(amount, reason) {
        const notification = document.createElement('div');
        notification.className = 'xp-gain-notification';
        notification.innerHTML = `
            <div class="xp-icon">⭐</div>
            <div class="xp-text">
                <strong>+${amount} XP</strong>
                ${reason ? `<div class="xp-reason">${reason}</div>` : ''}
            </div>
        `;
        notification.style.cssText = `
            position: fixed;
            top: 80px;
            right: 20px;
            background: linear-gradient(135deg, rgba(139, 92, 246, 0.95), rgba(59, 130, 246, 0.95));
            color: white;
            padding: 15px 25px;
            border-radius: 12px;
            box-shadow: 0 8px 24px rgba(139, 92, 246, 0.4);
            display: flex;
            align-items: center;
            gap: 12px;
            z-index: 10000;
            animation: slideInRight 0.4s ease-out, pulse 0.5s ease 0.4s, fadeOut 0.3s ease 2.5s forwards;
            font-family: 'Inter', sans-serif;
        `;

        document.body.appendChild(notification);

        // Animate XP bar
        this.animateXPBar();

        // Remove after animation
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    // Animate XP progress bar
    animateXPBar() {
        const progressFill = document.getElementById('xp-progress-fill');
        if (progressFill) {
            const levelXP = this.getXPForCurrentLevel();
            const nextLevelXP = this.getXPForNextLevel();
            const progress = ((this.currentXP - levelXP) / (nextLevelXP - levelXP)) * 100;

            progressFill.style.transition = 'width 0.8s cubic-bezier(0.4, 0, 0.2, 1)';
            progressFill.style.width = `${Math.min(progress, 100)}%`;
        }

        // Update level labels in achievements section
        const currentLevelEl = document.getElementById('current-level');
        const nextLevelEl = document.getElementById('next-level');
        if (currentLevelEl) currentLevelEl.textContent = this.currentLevel;
        if (nextLevelEl) nextLevelEl.textContent = this.currentLevel + 1;

        // Update XP text
        const xpText = document.getElementById('stat-total-xp');
        if (xpText) xpText.textContent = this.currentXP;
    }

    // Get XP required for current level
    getXPForCurrentLevel() {
        let totalXP = 0;
        let levelXP = 100;
        for (let i = 1; i < this.currentLevel; i++) {
            totalXP += levelXP;
            levelXP += 50;
        }
        return totalXP;
    }

    // Get XP required for next level
    getXPForNextLevel() {
        return this.getXPForCurrentLevel() + (100 + (this.currentLevel - 1) * 50);
    }

    // Level up with celebration animation
    levelUp(newLevel) {
        this.currentLevel = newLevel;

        // Award bonus coins for leveling up
        if (window.avatarSystem) {
            window.avatarSystem.awardCoins(100, `Level ${newLevel} reached!`);
        }

        // Show level up modal
        this.showLevelUpCelebration(newLevel);

        // Update UI
        const levelElements = document.querySelectorAll('#user-level, #stat-level');
        levelElements.forEach(el => {
            if (el) {
                this.animateNumber(el, parseInt(el.textContent), newLevel, 600);
            }
        });

        // Animate level progress bar to next level
        const currentLevelEl = document.getElementById('current-level');
        const nextLevelEl = document.getElementById('next-level');
        const progressFill = document.getElementById('xp-progress-fill');

        if (currentLevelEl && nextLevelEl && progressFill) {
            // Animate to 100% first
            progressFill.style.transition = 'width 0.8s cubic-bezier(0.4, 0, 0.2, 1)';
            progressFill.style.width = '100%';

            // After animation, reset and update labels
            setTimeout(() => {
                progressFill.style.transition = 'none';
                progressFill.style.width = '0%';

                // Update level labels
                this.animateNumber(currentLevelEl, parseInt(currentLevelEl.textContent), newLevel, 400);
                this.animateNumber(nextLevelEl, parseInt(nextLevelEl.textContent), newLevel + 1, 400);

                // Restart progress animation
                setTimeout(() => {
                    progressFill.style.transition = 'width 0.8s cubic-bezier(0.4, 0, 0.2, 1)';
                    const levelXP = this.getXPForCurrentLevel();
                    const nextLevelXP = this.getXPForNextLevel();
                    const progress = ((this.currentXP - levelXP) / (nextLevelXP - levelXP)) * 100;
                    progressFill.style.width = `${Math.min(progress, 100)}%`;
                }, 50);
            }, 800);
        }
    }

    // Show level up celebration with confetti
    showLevelUpCelebration(level) {
        const modal = document.createElement('div');
        modal.className = 'level-up-modal';
        modal.innerHTML = `
            <div class="level-up-content glass-card">
                <div class="level-up-badge">🎉</div>
                <h2 class="gradient-text">Level Up!</h2>
                <div class="new-level">Level ${level}</div>
                <p>You're making great progress!</p>
                <button onclick="this.closest('.level-up-modal').remove()" class="btn btn-primary">
                    Continue Learning
                </button>
            </div>
        `;
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10001;
            animation: fadeIn 0.3s ease;
        `;

        document.body.appendChild(modal);

        // Trigger confetti
        this.createConfetti();

        // Auto-dismiss after 5 seconds
        setTimeout(() => {
            modal.style.animation = 'fadeOut 0.3s ease';
            setTimeout(() => modal.remove(), 300);
        }, 5000);
    }

    // Create confetti effect
    createConfetti() {
        const colors = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ec4899'];
        const confettiCount = 50;

        for (let i = 0; i < confettiCount; i++) {
            setTimeout(() => {
                const confetti = document.createElement('div');
                confetti.className = 'confetti';
                confetti.style.cssText = `
                    position: fixed;
                    width: 10px;
                    height: 10px;
                    background: ${colors[Math.floor(Math.random() * colors.length)]};
                    top: -10px;
                    left: ${Math.random() * 100}%;
                    opacity: 1;
                    transform: rotate(${Math.random() * 360}deg);
                    animation: confettiFall ${2 + Math.random() * 2}s linear forwards;
                    z-index: 10002;
                    border-radius: 50%;
                `;
                document.body.appendChild(confetti);

                setTimeout(() => confetti.remove(), 4000);
            }, i * 30);
        }
    }

    // Unlock achievement with animation
    unlockAchievement(achievementId, title, description, icon = '🏆') {
        if (this.achievements.includes(achievementId)) {
            return; // Already unlocked
        }

        this.achievements.push(achievementId);
        this.showAchievementNotification(title, description, icon);

        // Award coins for achievement
        if (window.avatarSystem) {
            window.avatarSystem.awardCoins(50, `Achievement: ${title}`);
        }

        // Update achievements UI
        this.updateAchievementsDisplay();
    }

    // Show achievement unlock notification
    showAchievementNotification(title, description, icon) {
        const notification = document.createElement('div');
        notification.className = 'achievement-notification';
        notification.innerHTML = `
            <div class="achievement-icon">${icon}</div>
            <div class="achievement-details">
                <div class="achievement-title">Achievement Unlocked!</div>
                <div class="achievement-name">${title}</div>
                <div class="achievement-desc">${description}</div>
            </div>
        `;
        notification.style.cssText = `
            position: fixed;
            top: 80px;
            right: 20px;
            background: linear-gradient(135deg, rgba(251, 191, 36, 0.95), rgba(245, 158, 11, 0.95));
            color: white;
            padding: 20px;
            border-radius: 16px;
            box-shadow: 0 12px 32px rgba(251, 191, 36, 0.5);
            max-width: 320px;
            z-index: 10000;
            animation: achievementSlide 0.6s ease-out, achievementGlow 2s ease infinite 0.6s;
        `;

        document.body.appendChild(notification);

        // Play sound effect (optional)
        this.playAchievementSound();

        setTimeout(() => {
            notification.style.animation = 'fadeOut 0.4s ease';
            setTimeout(() => notification.remove(), 400);
        }, 4000);
    }

    // Update achievements display in dashboard
    updateAchievementsDisplay() {
        // This would update the actual achievement badges in the UI
        // Implementation depends on specific dashboard structure
    }

    // Animate number counting up
    animateNumber(element, from, to, duration) {
        const range = to - from;
        const startTime = performance.now();

        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            const easeOutQuart = 1 - Math.pow(1 - progress, 4);
            const current = Math.floor(from + range * easeOutQuart);

            element.textContent = current;

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                element.textContent = to;
            }
        };

        requestAnimationFrame(animate);
    }

    // Optional: Play achievement sound
    playAchievementSound() {
        // Could use Web Audio API to play a sound
        // For now, we'll skip to avoid requiring audio files
    }
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes pulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.05); }
    }
    
    @keyframes fadeOut {
        to {
            opacity: 0;
            transform: translateX(100px);
        }
    }
    
    @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
    }
    
    @keyframes achievementSlide {
        from {
            transform: translateX(400px) rotate(10deg);
            opacity: 0;
        }
        to {
            transform: translateX(0) rotate(0);
            opacity: 1;
        }
    }
    
    @keyframes achievementGlow {
        0%, 100% { box-shadow: 0 12px 32px rgba(251, 191, 36, 0.5); }
        50% { box-shadow: 0 12px 48px rgba(251, 191, 36, 0.8), 0 0 20px rgba(251, 191, 36, 0.6); }
    }
    
    @keyframes confettiFall {
        to {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
        }
    }
    
    .level-up-content {
        text-align: center;
        padding: 50px;
        max-width: 400px;
        animation: pulse 0.6s ease;
    }
    
    .level-up-badge {
        font-size: 4rem;
        margin-bottom: 20px;
        animation: pulse 1s ease infinite;
    }
    
    .new-level {
        font-size: 3rem;
        font-weight: 800;
        background: linear-gradient(135deg, #8b5cf6, #3b82f6);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        margin: 20px 0;
    }
`;
document.head.appendChild(style);

// Initialize on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => GamificationManager.init());
} else {
    GamificationManager.init();
}

// Export for use in other scripts
window.GamificationManager = GamificationManager;
