// Hints Generator Frontend Logic

async function generateHints() {
    const topic = document.getElementById('topic-input').value.trim();
    const question = document.getElementById('question-input').value.trim();
    const fileInput = document.getElementById('file-input');
    const file = fileInput.files[0];

    if (!topic && !question && !file) {
        alert('Please enter a topic, question, or upload a file');
        return;
    }

    // Validate file type if file is selected
    if (file) {
        const allowedTypes = ['.pdf', '.docx', '.txt'];
        const fileExtension = '.' + file.name.split('.').pop().toLowerCase();

        if (!allowedTypes.includes(fileExtension)) {
            alert('Please upload a valid file type: PDF, DOCX, or TXT');
            return;
        }

        // Check file size (10MB limit)
        if (file.size > 10 * 1024 * 1024) {
            alert('File size must be less than 10MB');
            return;
        }
    }

    // Show loading
    document.getElementById('loading').style.display = 'block';
    document.getElementById('results').style.display = 'none';

    try {
        const token = localStorage.getItem('token');

        if (file) {
            // Handle file upload
            const formData = new FormData();
            formData.append('file', file);
            if (topic) formData.append('topic', topic);
            if (question) formData.append('question', question);

            const res = await fetch(`${API_URL}/hints/generate`, {
                method: 'POST',
                headers: {
                    'x-auth-token': token
                },
                body: formData
            });
            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Failed to generate hints');
            }

            displayHints(data);
        } else {
            // Handle regular request
            const res = await fetch(`${API_URL}/hints/generate`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-auth-token': token
                },
                body: JSON.stringify({ topic, question })
            });
            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Failed to generate hints');
            }

            displayHints(data);
        }
    } catch (err) {
        console.error('Hints generation error:', err);
        const errorMessage = err.message || 'Failed to generate hints. Please try again.';
        alert(errorMessage);
        document.getElementById('loading').style.display = 'none';
    }
}

function displayHints(data) {
    document.getElementById('loading').style.display = 'none';
    document.getElementById('results').style.display = 'block';

    // Display Quick Concept Hints
    const quickHintsContainer = document.getElementById('quick-hints-container');
    quickHintsContainer.innerHTML = '';
    if (data.quickConceptHints && data.quickConceptHints.length > 0) {
        const ul = document.createElement('ul');
        ul.style.cssText = 'list-style: none; padding: 0;';
        data.quickConceptHints.forEach(hint => {
            const li = document.createElement('li');
            li.style.cssText = 'margin-bottom: 12px; padding: 12px 12px 12px 30px; background: rgba(42, 199, 255, 0.05); border-left: 3px solid var(--primary); border-radius: 6px; position: relative;';
            li.innerHTML = `<span style="position: absolute; left: 10px; color: var(--primary);">💡</span> ${hint}`;
            ul.appendChild(li);
        });
        quickHintsContainer.appendChild(ul);
    } else {
        quickHintsContainer.innerHTML = '<p style="color: var(--text-muted);">No quick hints available</p>';
    }

    // Display Memory Cues
    const memoryCuesContainer = document.getElementById('memory-cues-container');
    memoryCuesContainer.innerHTML = '';
    if (data.memoryCues && data.memoryCues.length > 0) {
        data.memoryCues.forEach(cue => {
            const cueDiv = document.createElement('div');
            cueDiv.style.cssText = 'margin-bottom: 15px; padding: 15px; background: rgba(155, 89, 255, 0.05); border-radius: 8px; border: 1px solid rgba(155, 89, 255, 0.2);';
            cueDiv.innerHTML = `<p style="color: var(--secondary); font-weight: 600; margin-bottom: 8px;">🎯 ${cue.title || 'Memory Trick'}</p>
                                <p style="color: var(--text-muted);">${cue.description || cue}</p>`;
            memoryCuesContainer.appendChild(cueDiv);
        });
    } else {
        memoryCuesContainer.innerHTML = '<p style="color: var(--text-muted);">No memory cues available</p>';
    }

    // Display Revision Bullets
    const revisionContainer = document.getElementById('revision-container');
    revisionContainer.innerHTML = '';
    if (data.revisionBullets && data.revisionBullets.length > 0) {
        const ul = document.createElement('ul');
        ul.style.cssText = 'list-style: none; padding: 0;';
        data.revisionBullets.forEach(bullet => {
            const li = document.createElement('li');
            li.style.cssText = 'margin-bottom: 10px; padding-left: 25px; position: relative; color: var(--text-muted);';
            li.innerHTML = `<span style="position: absolute; left: 0; color: var(--accent);">✓</span> ${bullet}`;
            ul.appendChild(li);
        });
        revisionContainer.appendChild(ul);
    } else {
        revisionContainer.innerHTML = '<p style="color: var(--text-muted);">No revision bullets available</p>';
    }

    // Display Layered Hints
    if (data.layeredHints) {
        // Easy Level
        const easyHints = document.getElementById('easy-hints');
        easyHints.innerHTML = '';
        if (data.layeredHints.easy && data.layeredHints.easy.length > 0) {
            const ul = document.createElement('ul');
            ul.style.cssText = 'list-style: none; padding: 0;';
            data.layeredHints.easy.forEach(hint => {
                const li = document.createElement('li');
                li.style.cssText = 'margin-bottom: 8px; color: var(--text-muted);';
                li.textContent = `• ${hint}`;
                ul.appendChild(li);
            });
            easyHints.appendChild(ul);
        } else {
            easyHints.innerHTML = '<p style="color: var(--text-muted);">No easy hints available</p>';
        }

        // Medium Level
        const mediumHints = document.getElementById('medium-hints');
        mediumHints.innerHTML = '';
        if (data.layeredHints.medium && data.layeredHints.medium.length > 0) {
            const ul = document.createElement('ul');
            ul.style.cssText = 'list-style: none; padding: 0;';
            data.layeredHints.medium.forEach(hint => {
                const li = document.createElement('li');
                li.style.cssText = 'margin-bottom: 8px; color: var(--text-muted);';
                li.textContent = `• ${hint}`;
                ul.appendChild(li);
            });
            mediumHints.appendChild(ul);
        } else {
            mediumHints.innerHTML = '<p style="color: var(--text-muted);">No medium hints available</p>';
        }

        // Hard Level
        const hardHints = document.getElementById('hard-hints');
        hardHints.innerHTML = '';
        if (data.layeredHints.hard && data.layeredHints.hard.length > 0) {
            const ul = document.createElement('ul');
            ul.style.cssText = 'list-style: none; padding: 0;';
            data.layeredHints.hard.forEach(hint => {
                const li = document.createElement('li');
                li.style.cssText = 'margin-bottom: 8px; color: var(--text-muted);';
                li.textContent = `• ${hint}`;
                ul.appendChild(li);
            });
            hardHints.appendChild(ul);
        } else {
            hardHints.innerHTML = '<p style="color: var(--text-muted);">No hard hints available</p>';
        }
    }

    // Scroll to results
    document.getElementById('results').scrollIntoView({ behavior: 'smooth' });
}
