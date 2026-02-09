let currentQuiz = null;
let userAnswers = {};

document.getElementById('generate-btn').addEventListener('click', async () => {
    const topic = document.getElementById('topic').value;
    const difficulty = document.getElementById('difficulty').value;
    const count = document.getElementById('count').value;

    if (!topic) return alert('Please enter a topic');

    document.getElementById('quiz-setup').style.display = 'none';
    document.getElementById('loading').style.display = 'block';

    try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/quiz/generate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-auth-token': token
            },
            body: JSON.stringify({ topic, difficulty, count })
        });
        const data = await res.json();
        currentQuiz = data;
        renderQuiz(data);
    } catch (err) {
        console.error(err);
        alert('Failed to generate quiz');
        document.getElementById('loading').style.display = 'none';
        document.getElementById('quiz-setup').style.display = 'block';
    }
});

function renderQuiz(data) {
    document.getElementById('loading').style.display = 'none';
    const container = document.getElementById('questions-container');
    container.innerHTML = '';

    data.questions.forEach((q, index) => {
        const card = document.createElement('div');
        card.className = 'glass-card fade-in';
        card.style.padding = '30px';
        card.style.marginBottom = '20px';

        let optionsHtml = '';
        q.options.forEach((opt, i) => {
            optionsHtml += `
        <div class="option" onclick="selectOption(${index}, '${opt}', this)" 
             style="padding: 15px; margin-bottom: 10px; background: rgba(255,255,255,0.05); border-radius: 8px; cursor: pointer; border: 1px solid transparent; transition: all 0.2s;">
          ${opt}
        </div>
      `;
        });

        card.innerHTML = `
      <h3 style="margin-bottom: 20px;">${index + 1}. ${q.question}</h3>
      <div>${optionsHtml}</div>
    `;
        container.appendChild(card);
    });

    document.getElementById('quiz-area').style.display = 'block';
}

function selectOption(qIndex, option, element) {
    userAnswers[qIndex] = option;

    // Visual feedback
    const parent = element.parentElement;
    Array.from(parent.children).forEach(child => {
        child.style.borderColor = 'transparent';
        child.style.background = 'rgba(255,255,255,0.05)';
    });
    element.style.borderColor = 'var(--primary)';
    element.style.background = 'rgba(42, 199, 255, 0.1)';
}

document.getElementById('submit-quiz').addEventListener('click', async () => {
    if (!currentQuiz) return;

    let score = 0;
    const details = [];

    currentQuiz.questions.forEach((q, index) => {
        const selected = userAnswers[index];
        const correct = q.answer; // Note: In a real app, maybe hide answer from client initially
        const isCorrect = selected === correct; // Simple string match, might need better logic
        // Actually, the AI generates "answer" as text. We need to match it.
        // Sometimes AI returns "Option A" or just the text. 
        // For robustness, we'll assume exact text match for now or partial.

        // Let's assume exact match for simplicity as we render options from AI
        if (selected && (selected.includes(correct) || correct.includes(selected))) {
            score++;
        }

        details.push({
            question: q.question,
            selected,
            correct,
            isCorrect: selected === correct
        });
    });

    // Save Result
    try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/quiz/save`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-auth-token': token
            },
            body: JSON.stringify({
                topic: document.getElementById('topic').value,
                score,
                total: currentQuiz.questions.length,
                details
            })
        });
        const data = await res.json();

        // Show Results
        document.getElementById('quiz-area').style.display = 'none';
        document.getElementById('results-area').style.display = 'block';
        document.getElementById('score-display').innerText = `${score}/${currentQuiz.questions.length}`;
        document.getElementById('xp-gained').innerText = `+${data.xpGained} XP Gained`;

        // Notify Parent Dashboard to Update Stats
        window.parent.postMessage({ type: 'USER_DATA_UPDATED' }, '*');

        // Confetti
        if (window.confetti) {
            confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 }
            });
        }
    } catch (err) {
        console.error(err);
        alert('Failed to save results');
    }
});
