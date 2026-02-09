// Initialize TTS Manager
let studyPlanTTS = null;

document.getElementById('generate-btn').addEventListener('click', async () => {
    const subjects = document.getElementById('subjects').value;
    const days = document.getElementById('days').value;

    if (!subjects) return alert('Please enter subjects');

    document.getElementById('loading').style.display = 'block';
    document.getElementById('plan-container').style.display = 'none';
    document.getElementById('tts-controls-container').style.display = 'none';

    try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/studyplan/generate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-auth-token': token
            },
            body: JSON.stringify({ subjects, days })
        });
        const data = await res.json();

        renderPlan(data.studyPlan.plan);
        document.getElementById('loading').style.display = 'none';
        document.getElementById('plan-container').style.display = 'block';

        // Initialize TTS for the generated plan
        initializeTTS();
    } catch (err) {
        console.error(err);
        alert('Failed to generate study plan');
        document.getElementById('loading').style.display = 'none';
    }
});

function renderPlan(plan) {
    const container = document.getElementById('plan-container');
    container.innerHTML = '';

    Object.keys(plan).forEach(day => {
        const card = document.createElement('div');
        card.className = 'glass-card plan-day-card';
        card.style.padding = '20px';
        card.style.marginBottom = '20px';

        let tasksHtml = '';
        plan[day].forEach(task => {
            tasksHtml += `<li style="margin-bottom: 10px; color: var(--text-muted);">${task}</li>`;
        });

        card.innerHTML = `
      <h3 style="color: var(--primary); margin-bottom: 15px;">${day}</h3>
      <ul style="padding-left: 20px;">${tasksHtml}</ul>
    `;
        container.appendChild(card);
    });
}

function initializeTTS() {
    // Create TTS manager if not exists
    if (!studyPlanTTS) {
        studyPlanTTS = new TTSManager();
    }

    // Extract all text from the plan
    const planContainer = document.getElementById('plan-container');
    const planText = extractPlanText(planContainer);

    studyPlanTTS.setText(planText);

    // Create TTS controls
    const controlsContainer = document.getElementById('tts-controls-container');
    controlsContainer.style.display = 'block';
    createTTSControls('tts-controls-container', studyPlanTTS);

    // Add highlight effect during speech
    studyPlanTTS.setHighlightCallback((charIndex, charLength) => {
        // Optional: Add visual highlight as text is spoken
    });
}

function extractPlanText(container) {
    const dayCards = container.querySelectorAll('.plan-day-card');
    let fullText = 'Your Study Plan. ';

    dayCards.forEach(card => {
        const dayTitle = card.querySelector('h3').textContent;
        const tasks = Array.from(card.querySelectorAll('li')).map(li => li.textContent);

        fullText += `${dayTitle}. `;
        tasks.forEach((task, index) => {
            fullText += `Task ${index + 1}: ${task}. `;
        });
    });

    return fullText;
}
