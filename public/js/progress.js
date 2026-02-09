// Roadmap Data (Mock Modules)
const roadMap = [
    { id: 1, name: "Module 1: Foundations", x: 10, y: 80, insights: "You've mastered the basics! +10% Critical Thinking." },
    { id: 2, name: "Module 2: Advanced Logic", x: 30, y: 30, insights: "Great logic application! +15% Problem Solving." },
    { id: 3, name: "Module 3: Data Structures", x: 50, y: 70, insights: "Memory optimization improved by 20%." },
    { id: 4, name: "Module 4: Algorithms", x: 70, y: 20, insights: "Algorithm efficiency up by 18%." },
    { id: 5, name: "Module 5: System Design", x: 90, y: 60, insights: "System architecture knowledge unlocked!" }
];

document.addEventListener('DOMContentLoaded', async () => {
    const container = document.getElementById('activity-log');
    const mapContainer = document.getElementById('constellation-map');

    try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/progress`, {
            headers: { 'x-auth-token': token }
        });
        const logs = await res.json();

        // Render Logs
        renderLogs(container, logs);

        // Render Graph
        renderProgressChart(logs);

        // Determine Progress Level (Mock Logic based on log count)
        // In a real app, this would come from the backend user profile or progress stats
        const level = Math.min(logs.length > 0 ? Math.ceil(logs.length / 2) : 1, roadMap.length);

        // Render Constellation
        renderConstellation(mapContainer, level);

        // Start Comet Animation
        if (level < roadMap.length) {
            setTimeout(() => animateComet(level), 1000); // Delay for enter animation
        }

        // Spawn Floating AI Suggestion
        setTimeout(() => spawnFloatingSuggestion(level), 3000);


    } catch (err) {
        console.error(err);
        container.innerHTML = '<p>Failed to load progress.</p>';
    }
});

function renderLogs(container, logs) {
    if (logs.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-muted);">No activity yet. Start learning!</p>';
        return;
    }

    logs.forEach(log => {
        const div = document.createElement('div');
        div.style.background = 'rgba(255,255,255,0.05)';
        div.style.padding = '15px';
        div.style.borderRadius = '8px';
        div.style.display = 'flex';
        div.style.justifyContent = 'space-between';
        div.style.alignItems = 'center';

        const date = new Date(log.date).toLocaleDateString();

        div.innerHTML = `
    <div>
      <div style="font-weight: 600;">${formatAction(log.action)}</div>
      <div style="font-size: 0.9rem; color: var(--text-muted);">${log.details}</div>
    </div>
    <div style="text-align: right;">
      <div style="color: var(--primary); font-weight: bold;">+${log.xpGained} XP</div>
      <div style="font-size: 0.8rem; color: var(--text-muted);">${date}</div>
    </div>
  `;
        container.appendChild(div);
    });
}

function formatAction(action) {
    return action.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}

// --- Constellation & Animation Functions ---

function renderConstellation(container, currentLevel) {
    const svg = document.getElementById('constellation-lines');
    const width = container.offsetWidth;
    const height = container.offsetHeight;

    // Draw Lines
    let svgContent = '';
    for (let i = 0; i < roadMap.length - 1; i++) {
        const start = roadMap[i];
        const end = roadMap[i + 1];

        // Coordinates as percentage to pixels
        const x1 = (start.x / 100) * width;
        const y1 = (start.y / 100) * height;
        const x2 = (end.x / 100) * width;
        const y2 = (end.y / 100) * height;

        svgContent += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="connection-line" />`;
    }
    svg.innerHTML = svgContent;

    // Draw Planets
    roadMap.forEach((node, index) => {
        const planet = document.createElement('div');
        planet.className = `planet ${index + 1 < currentLevel ? 'completed' : (index + 1 === currentLevel ? 'unlocked' : 'locked')}`;
        planet.style.left = `${node.x}%`;
        planet.style.top = `${node.y}%`;

        // Correct centering: translate -50% -50%
        planet.style.transform = 'translate(-50%, -50%)';

        // Planet Label
        const label = document.createElement('div');
        label.className = 'planet-label';
        label.innerText = node.name;
        planet.appendChild(label);

        // Hover Insight
        const insight = document.createElement('div');
        insight.className = 'planet-insight';
        insight.innerHTML = `
            <span class="insight-stat">AI Analysis</span>
            ${node.insights}
        `;
        planet.appendChild(insight);

        container.appendChild(planet);
    });
}

function animateComet(currentLevel) {
    const comet = document.getElementById('comet');
    const container = document.getElementById('constellation-map');
    const width = container.offsetWidth;
    const height = container.offsetHeight;

    if (currentLevel >= roadMap.length) return; // Finished everything

    const startNode = roadMap[currentLevel - 1];
    const endNode = roadMap[currentLevel];

    const startX = (startNode.x / 100) * width;
    const startY = (startNode.y / 100) * height;
    const endX = (endNode.x / 100) * width;
    const endY = (endNode.y / 100) * height;

    comet.style.display = 'block';

    // We animate using WAAPI (Web Animations API) to easy control movement
    const keyframes = [
        { left: `${startX}px`, top: `${startY}px`, opacity: 0 },
        { left: `${startX}px`, top: `${startY}px`, opacity: 1, offset: 0.1 },
        { left: `${endX}px`, top: `${endY}px`, opacity: 1, offset: 0.9 },
        { left: `${endX}px`, top: `${endY}px`, opacity: 0 }
    ];

    const duration = 4000; // 4 seconds travel time

    const animation = comet.animate(keyframes, {
        duration: duration,
        iterations: Infinity,
        easing: 'ease-in-out'
    });
}

function spawnFloatingSuggestion(level) {
    const container = document.getElementById('holo-container');
    const nextModule = roadMap[level] || roadMap[roadMap.length - 1];

    const card = document.createElement('div');
    card.className = 'holo-card';
    card.innerHTML = `
        <div class="holo-title">
            <span>✨</span> AI Recommendation
        </div>
        <div class="holo-body">
            Based on your recent performance, your next best lesson is <strong>${nextModule.name}</strong>.
        </div>
    `;

    container.appendChild(card);

    // Trigger enter animation
    setTimeout(() => {
        card.classList.add('show');
    }, 100);

    // Auto dismiss after 8 seconds
    setTimeout(() => {
        card.classList.remove('show');
        setTimeout(() => card.remove(), 600);
    }, 8000);
}

function renderProgressChart(logs) {
    const ctx = document.getElementById('progressChart').getContext('2d');

    // Process logs to get XP per day
    const xpByDate = {};
    logs.forEach(log => {
        const date = new Date(log.date).toLocaleDateString();
        xpByDate[date] = (xpByDate[date] || 0) + log.xpGained;
    });

    const labels = Object.keys(xpByDate).sort((a, b) => new Date(a) - new Date(b));
    const data = labels.map(date => xpByDate[date]);

    // If no data, show mockup data
    if (labels.length === 0) {
        labels.push('Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5');
        data.push(10, 25, 15, 40, 60);
    }

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'XP Gained',
                data: data,
                borderColor: '#ec4899',
                backgroundColor: 'rgba(236, 72, 153, 0.2)',
                tension: 0.4,
                fill: true,
                pointBackgroundColor: '#10b981',
                pointRadius: 5
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    labels: { color: '#fff' }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(255, 255, 255, 0.1)' },
                    ticks: { color: '#ccc' }
                },
                x: {
                    grid: { color: 'rgba(255, 255, 255, 0.1)' },
                    ticks: { color: '#ccc' }
                }
            }
        }
    });
}
