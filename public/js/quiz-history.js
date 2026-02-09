// Quiz History Frontend Logic

async function loadQuizHistory() {
    try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/quiz/history`, {
            headers: { 'x-auth-token': token }
        });
        const quizzes = await res.json();

        if (!quizzes || quizzes.length === 0) {
            document.getElementById('empty-state').style.display = 'block';
            document.getElementById('quiz-list').style.display = 'none';
            return;
        }

        // Calculate stats
        const totalQuizzes = quizzes.length;
        const totalScore = quizzes.reduce((sum, quiz) => sum + (quiz.score || 0), 0);
        const avgScore = Math.round(totalScore / totalQuizzes);
        const totalXP = quizzes.reduce((sum, quiz) => sum + (quiz.xpEarned || 0), 0);

        // Display stats
        document.getElementById('total-quizzes').textContent = totalQuizzes;
        document.getElementById('avg-score').textContent = `${avgScore}%`;
        document.getElementById('total-xp').textContent = totalXP;

        // Display quiz cards
        const quizzesContainer = document.getElementById('quizzes-container');
        quizzesContainer.innerHTML = '';

        quizzes.forEach(quiz => {
            const quizCard = document.createElement('div');
            quizCard.className = 'glass-card';
            quizCard.style.cssText = 'padding: 25px; margin-bottom: 20px; transition: transform 0.3s;';

            const date = new Date(quiz.createdAt || quiz.date);
            const dateStr = date.toLocaleDateString();
            const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            const scoreColor = quiz.score >= 80 ? '#4ade80' : quiz.score >= 60 ? '#f59e0b' : '#ec4899';

            quizCard.innerHTML = `
                <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 15px;">
                    <div style="flex: 1;">
                        <h3 style="color: var(--primary); margin-bottom: 8px;">${quiz.topic || 'Quiz'}</h3>
                        <p style="color: var(--text-muted); font-size: 0.9rem;">${dateStr} at ${timeStr}</p>
                    </div>
                    <div style="text-align: right;">
                        <div style="font-size: 2rem; font-weight: 700; color: ${scoreColor};">${quiz.score || 0}%</div>
                        <p style="color: var(--text-muted); font-size: 0.85rem;">${quiz.correctAnswers || 0}/${quiz.totalQuestions || 0} correct</p>
                    </div>
                </div>
                <div style="display: flex; gap: 20px; margin-top: 15px; padding-top: 15px; border-top: 1px solid var(--glass-border);">
                    <div>
                        <span style="color: var(--text-muted);">XP Earned:</span>
                        <span style="color: var(--accent); font-weight: 600; margin-left: 8px;">+${quiz.xpEarned || 0}</span>
                    </div>
                    ${quiz.timeSpent ? `
                    <div>
                        <span style="color: var(--text-muted);">Time Spent:</span>
                        <span style="color: var(--secondary); font-weight: 600; margin-left: 8px;">${quiz.timeSpent}</span>
                    </div>
                    ` : ''}
                </div>
            `;

            quizzesContainer.appendChild(quizCard);
        });

    } catch (err) {
        console.error('Error loading quiz history:', err);
        document.getElementById('empty-state').style.display = 'block';
        document.getElementById('quiz-list').style.display = 'none';
    }
}

// Load on page load
loadQuizHistory();
