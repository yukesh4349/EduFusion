// Dashboard Dynamic Features - Tasks, Insights, Progress Updates

// Global state
let currentUser = null;
let tasksRefreshInterval = null;

// Initialize dashboard features
async function initDashboardFeatures() {
    await fetchUserProfile();
    await loadDynamicTasks();
    await loadDailyInsight();
    setupProgressAnimations();

    // Refresh tasks every 5 minutes
    tasksRefreshInterval = setInterval(loadDynamicTasks, 5 * 60 * 1000);
}

// Fetch user profile for personalization
async function fetchUserProfile() {
    try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/auth/user`, {
            headers: { 'x-auth-token': token }
        });
        currentUser = await res.json();
        updateUserStats();
    } catch (err) {
        console.error('Failed to fetch user profile:', err);
    }
}

// Update user stats with animations
function updateUserStats() {
    if (!currentUser) return;

    // Animate XP update
    animateNumber('user-xp', currentUser.xp || 0);

    // Animate level
    const levelElement = document.getElementById('user-level');
    if (levelElement) {
        const newLevel = currentUser.level || 1;
        const oldLevel = parseInt(levelElement.textContent) || 1;

        if (newLevel > oldLevel) {
            triggerLevelUpAnimation(newLevel);
        }
        levelElement.textContent = newLevel;
    }

    // Update streak
    const streakElement = document.getElementById('daily-streak');
    if (streakElement) {
        animateNumber('daily-streak', currentUser.streak || 0);
    }

    // Update quizzes taken
    const quizzesElement = document.getElementById('quizzes-taken');
    if (quizzesElement) {
        const quizCount = currentUser.quizzesTaken ? currentUser.quizzesTaken.length : 0;
        animateNumber('quizzes-taken', quizCount);
    }

    // Update XP progress bar
    updateXPProgressBar();
}

// Animate number transitions
function animateNumber(elementId, targetValue) {
    const element = document.getElementById(elementId);
    if (!element) return;

    const startValue = parseInt(element.textContent) || 0;
    const duration = 1000; // 1 second
    const steps = 30;
    const increment = (targetValue - startValue) / steps;
    let current = startValue;
    let step = 0;

    element.classList.add('smooth-number');

    const interval = setInterval(() => {
        step++;
        current += increment;
        element.textContent = Math.round(current);

        if (step >= steps) {
            element.textContent = targetValue;
            clearInterval(interval);
            element.classList.add('stat-update');
            setTimeout(() => element.classList.remove('stat-update'), 500);
        }
    }, duration / steps);
}

// Update XP progress bar with animation
function updateXPProgressBar() {
    const progressBar = document.querySelector('.xp-bar-fill');
    if (!progressBar || !currentUser) return;

    const xpInCurrentLevel = currentUser.xp % 500;
    const percentage = (xpInCurrentLevel / 500) * 100;

    progressBar.style.width = '0%';
    progressBar.classList.add('xp-bar-fill');

    setTimeout(() => {
        progressBar.style.width = `${percentage}%`;
    }, 100);
}

// Level up animation
function triggerLevelUpAnimation(newLevel) {
    // Create level up text
    const levelUpText = document.createElement('div');
    levelUpText.className = 'level-up-text';
    levelUpText.textContent = `Level ${newLevel}!`;
    levelUpText.style.left = '50%';
    levelUpText.style.top = '50%';
    document.body.appendChild(levelUpText);

    setTimeout(() => levelUpText.remove(), 2000);

    // Trigger confetti
    triggerConfetti();

    // Show XP notification
    showXPNotification('+50 XP', 'level-up');
}

// Confetti animation
function triggerConfetti() {
    const colors = ['#3b82f6', '#9b59ff', '#fbbf24', '#10b981', '#ef4444'];

    for (let i = 0; i < 50; i++) {
        setTimeout(() => {
            const confetti = document.createElement('div');
            confetti.className = 'confetti';
            confetti.style.left = Math.random() * 100 + '%';
            confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.animationDelay = Math.random() * 2 + 's';
            document.body.appendChild(confetti);

            setTimeout(() => confetti.remove(), 3000);
        }, i * 30);
    }
}

// XP gain notification
function showXPNotification(xpText, source) {
    const notification = document.createElement('div');
    notification.className = 'xp-notification';
    notification.textContent = xpText;
    notification.style.left = '50%';
    notification.style.top = '40%';
    document.body.appendChild(notification);

    setTimeout(() => notification.remove(), 1500);
}

// Load dynamic tasks
async function loadDynamicTasks() {
    try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/tasks/upcoming`, {
            headers: { 'x-auth-token': token }
        });
        const data = await res.json();

        renderUpcomingTasks(data.tasks);
    } catch (err) {
        console.error('Failed to load tasks:', err);
        // Fallback to default tasks if API fails
        renderDefaultTasks();
    }
}

// Render upcoming tasks
function renderUpcomingTasks(tasks) {
    const container = document.getElementById('upcoming-tasks-container');
    if (!container) return;

    container.innerHTML = tasks.map(task => `
        <div class="glass-card task-card shine-effect" style="padding: 15px; margin-bottom: 10px; cursor: pointer; transition: transform 0.3s;"
             onclick="handleTaskClick('${task.action}', ${task.id})">
            <div style="display: flex; align-items: center; gap: 12px;">
                <div style="width: 40px; height: 40px; border-radius: 8px; background: rgba(${getColorRGB(task.color)}, 0.2); display: flex; align-items: center; justify-content: center;">
                    <i data-lucide="${task.icon}" style="width: 20px; height: 20px; color: var(--${task.color});"></i>
                </div>
                <div style="flex: 1;">
                    <div style="font-weight: 600; margin-bottom: 4px;">${task.title}</div>
                    <div style="font-size: 0.85rem; color: var(--text-muted);">${task.description}</div>
                </div>
            </div>
        </div>
    `).join('');

    lucide.createIcons();
}

// Default tasks fallback
function renderDefaultTasks() {
    const defaultTasks = [
        { id: 1, icon: 'book-open', title: 'Complete Daily Quiz', description: 'Test your knowledge', color: 'primary', action: 'quiz.html' },
        { id: 2, icon: 'target', title: 'Create Mind Map', description: 'Visualize concepts', color: 'secondary', action: 'mindmap.html' },
        { id: 3, icon: 'calendar', title: 'Plan Your Week', description: 'Organize study schedule', color: 'accent', action: 'studyplan.html' }
    ];
    renderUpcomingTasks(defaultTasks);
}

// Handle task click
function handleTaskClick(action, taskId) {
    // Navigate to the task page
    loadFeature(action);

    // Complete the task (award XP)
    completeTask(taskId);
}

// Complete task and award XP
async function completeTask(taskId) {
    try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/tasks/complete`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-auth-token': token
            },
            body: JSON.stringify({ taskId })
        });

        const data = await res.json();

        if (data.success) {
            showXPNotification(`+${data.xpGained} XP`, 'task');
            currentUser.xp = data.newXP;
            currentUser.level = data.newLevel;
            updateUserStats();

            // Reload tasks after short delay
            setTimeout(loadDynamicTasks, 2000);
        }
    } catch (err) {
        console.error('Failed to complete task:', err);
    }
}

// Load daily insight - handled by daily-insights.js
async function loadDailyInsight() {
    // This is now handled by the standalone daily-insights.js file
    // which loads insights from localStorage with 35 rotating tips
}

// Setup progress animations
function setupProgressAnimations() {
    // Add hover effects to stat boxes
    document.querySelectorAll('.stat-box').forEach(box => {
        box.addEventListener('mouseenter', function () {
            this.style.transform = 'translateY(-5px)';
        });
        box.addEventListener('mouseleave', function () {
            this.style.transform = 'translateY(0)';
        });
    });

    // Achievement badges glow on hover
    document.querySelectorAll('.achievement-badge').forEach(badge => {
        badge.addEventListener('mouseenter', function () {
            this.classList.add('badge-glow');
        });
        badge.addEventListener('mouseleave', function () {
            this.classList.remove('badge-glow');
        });
    });
}

// Helper function to get RGB values from color name
function getColorRGB(colorName) {
    const colorMap = {
        'primary': '59, 130, 246',
        'secondary': '155, 89, 255',
        'accent': '16, 185, 129'
    };
    return colorMap[colorName] || '59, 130, 246';
}

// Initialize when dashboard loads
if (document.getElementById('dashboard-view')) {
    initDashboardFeatures();
}

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (tasksRefreshInterval) {
        clearInterval(tasksRefreshInterval);
    }
});
