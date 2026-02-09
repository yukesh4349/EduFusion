let currentSyllabusData = null;

function showResearch(event) {
    if (event) event.preventDefault();

    // Use global switchView if possible, or manual toggle matching dashboard.html
    const dashboard = document.getElementById('dashboard-view');
    const iframe = document.getElementById('feature-frame');
    const researchView = document.getElementById('research-view');

    // Hide others
    if (dashboard) dashboard.style.display = 'none';
    if (iframe) iframe.style.display = 'none';

    // Show Research
    if (researchView) {
        researchView.style.display = 'block';
        researchView.classList.add('fade-in');
    }

    // Update Sidebar Active State
    if (document.querySelectorAll) {
        document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
    }
    if (event && event.currentTarget) {
        event.currentTarget.classList.add('active');
    }
}

async function performDeepSearch() {
    const topic = document.getElementById('research-input').value;
    if (!topic) return alert("Please enter a topic.");

    // UI State
    document.getElementById('research-results').style.display = 'none';
    document.getElementById('research-loader').style.display = 'block';

    try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/research/deep-search', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-auth-token': token
            },
            body: JSON.stringify({ topic })
        });

        const data = await res.json();
        currentSyllabusData = data; // Store for download

        renderResults(data);

    } catch (err) {
        console.error(err);
        alert("Search Failed. Please try again.");
    } finally {
        document.getElementById('research-loader').style.display = 'none';
    }
}

function renderResults(data) {
    const container = document.getElementById('syllabus-content');
    let html = `<h3>${data.topic} - ${data.level}</h3>`;

    if (data.syllabus && Array.isArray(data.syllabus)) {
        data.syllabus.forEach(unit => {
            html += `
            <div style="margin-bottom: 20px; padding-bottom: 20px; border-bottom: 1px solid rgba(255,255,255,0.05);">
                <h4 style="color: var(--primary); margin-bottom: 5px;">${unit.title}</h4>
                <p style="font-size: 0.9rem; margin-bottom: 10px;">${unit.description || ''}</p>
                <ul style="padding-left: 20px; color: var(--text-muted);">
                    ${unit.chapters ? unit.chapters.map(ch => `<li>${ch}</li>`).join('') : ''}
                </ul>
            </div>`;
        });
    }

    container.innerHTML = html;

    // Render Books
    const booksContainer = document.getElementById('book-sources');
    if (data.sources && data.sources.length > 0) {
        booksContainer.innerHTML = data.sources.map(book => `
            <div class="glass-card" style="padding: 15px; font-size: 0.9rem;">
                <div style="font-weight: 600; color: white;">${book.title}</div>
                <div style="color: var(--text-muted); font-size: 0.8rem; margin-top: 5px;">${book.author}</div>
                ${book.year ? `<div style="font-size: 0.7rem; color: #4ade80; margin-top: 5px;">${book.year}</div>` : ''}
            </div>
        `).join('');
    } else {
        booksContainer.innerHTML = '<p style="color: var(--text-muted);">No direct book headers found via Scraping, but syllabus is inferred from curriculum standards.</p>';
    }

    document.getElementById('research-results').style.display = 'block';

    // Initialize TTS for research results
    if (typeof initializeResearchTTS === 'function') {
        initializeResearchTTS();
    }

    // Re-init icons
    lucide.createIcons();
}

async function downloadDoc(format) {
    if (!currentSyllabusData) return;

    try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/research/download', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-auth-token': token
            },
            body: JSON.stringify({ format, data: currentSyllabusData })
        });

        if (res.ok) {
            const blob = await res.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${currentSyllabusData.topic}_syllabus.${format === 'pdf' ? 'pdf' : 'docx'}`;
            document.body.appendChild(a);
            a.click();
            a.remove();
        } else {
            alert("Download failed.");
        }
    } catch (err) {
        console.error(err);
        alert("Error downloading file.");
    }
}

function handleHeaderSearch(event) {
    if (event.key === 'Enter') {
        const query = document.getElementById('header-search-input').value;
        if (query) {
            // Trigger Deep Search
            // 1. Activate the tab
            showResearch(event);
            // 2. Set the value
            const researchInput = document.getElementById('research-input');
            researchInput.value = query;
            // 3. Trigger search
            performDeepSearch();
        }
    }
}

// TTS for Academic Deep Search
let researchTTS = null;

function initializeResearchTTS() {
    if (typeof TTSManager === 'undefined') {
        console.warn('TTSManager not loaded');
        return;
    }

    if (!researchTTS) {
        researchTTS = new TTSManager();
    }

    // Extract syllabus text
    const syllabusContainer = document.getElementById('syllabus-content');
    if (!syllabusContainer) return;

    const syllabusText = extractSyllabusText(syllabusContainer);

    researchTTS.setText(syllabusText);

    // Create TTS controls
    const controlsContainer = document.getElementById('research-tts-controls');
    if (controlsContainer && typeof createTTSControls === 'function') {
        controlsContainer.style.display = 'block';
        createTTSControls('research-tts-controls', researchTTS);
    }
}

function extractSyllabusText(container) {
    const title = container.querySelector('h3')?.textContent || '';
    const sections = container.querySelectorAll('div');
    let fullText = title + '. ';

    sections.forEach(section => {
        const heading = section.querySelector('h4')?.textContent;
        const description = section.querySelector('p')?.textContent;
        const chapters = Array.from(section.querySelectorAll('li')).map(li => li.textContent);

        if (heading) fullText += heading + '. ';
        if (description) fullText += description + '. ';
        chapters.forEach(ch => fullText += ch + '. ');
    });

    return fullText;
}
