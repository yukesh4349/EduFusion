let currentContent = null;
let currentTopic = '';

document.getElementById('generate-btn').addEventListener('click', async () => {
    const topic = document.getElementById('topic').value;
    if (!topic) return alert('Please enter a topic');

    currentTopic = topic;
    document.getElementById('loading').style.display = 'block';
    document.getElementById('content-area').style.display = 'none';

    try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/deepdive`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-auth-token': token
            },
            body: JSON.stringify({ topic })
        });
        const data = await res.json();

        currentContent = data.deepDive.content;
        showLevel('beginner');

        document.getElementById('loading').style.display = 'none';
        document.getElementById('content-area').style.display = 'block';
    } catch (err) {
        console.error(err);
        alert('Failed to generate deep dive');
        document.getElementById('loading').style.display = 'none';
    }
});

function showLevel(level) {
    if (!currentContent) return;
    const data = currentContent[level];

    const html = `
    <h2 style="color: var(--primary); margin-bottom: 20px;">${data.title}</h2>
    <p style="margin-bottom: 20px; font-size: 1.1rem;">${data.content}</p>
    <h3 style="margin-bottom: 10px;">Key Points</h3>
    <ul style="padding-left: 20px; color: var(--text-muted);">
      ${data.keyPoints ? data.keyPoints.map(p => `<li>${p}</li>`).join('') : ''}
    </ul>
  `;

    document.getElementById('level-content').innerHTML = html;
}

// Download functions
async function downloadDeepDivePDF() {
    const filename = `${currentTopic.replace(/ /g, '_')}_DeepDive.pdf`;
    await downloadAsPDF('level-content', filename);
}

async function downloadDeepDiveDOCX() {
    const filename = `${currentTopic.replace(/ /g, '_')}_DeepDive.docx`;
    const contentData = extractContentForDOCX('level-content');
    contentData.title = currentTopic;
    await downloadAsDOCX(contentData, filename);
}
