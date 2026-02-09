// Question Bank Generator Frontend Logic

async function generateQuestionBank() {
    const topic = document.getElementById('topic-input').value.trim();
    const fileInput = document.getElementById('file-input');
    const file = fileInput.files[0];

    if (!topic && !file) {
        alert('Please enter a topic or upload a file');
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
        let requestBody;

        if (file) {
            // Handle file upload
            const formData = new FormData();
            formData.append('file', file);
            if (topic) formData.append('topic', topic);

            const res = await fetch(`${API_URL}/questionbank/generate`, {
                method: 'POST',
                headers: {
                    'x-auth-token': token
                },
                body: formData
            });
            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Failed to generate question bank');
            }

            displayResults(data);
        } else {
            // Handle topic-only request
            const res = await fetch(`${API_URL}/questionbank/generate`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-auth-token': token
                },
                body: JSON.stringify({ topic })
            });
            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Failed to generate question bank');
            }

            displayResults(data);
        }
    } catch (err) {
        console.error('Question bank generation error:', err);
        const errorMessage = err.message || 'Failed to generate question bank. Please try again.';
        alert(errorMessage);
        document.getElementById('loading').style.display = 'none';
    }
}

function displayResults(data) {
    document.getElementById('loading').style.display = 'none';
    document.getElementById('results').style.display = 'block';

    // Display MCQs
    const mcqsContainer = document.getElementById('mcqs-container');
    mcqsContainer.innerHTML = '';
    if (data.mcqs && data.mcqs.length > 0) {
        data.mcqs.forEach((mcq, index) => {
            const mcqDiv = document.createElement('div');
            mcqDiv.style.cssText = 'margin-bottom: 25px; padding: 20px; background: rgba(255,255,255,0.03); border-radius: 8px;';
            mcqDiv.innerHTML = `
                <p style="font-weight: 600; margin-bottom: 12px; color: var(--primary);">${index + 1}. ${mcq.question}</p>
                ${mcq.options ? mcq.options.map((opt, i) => `
                    <p style="margin-left: 20px; margin-bottom: 8px; color: var(--text-muted);">${String.fromCharCode(65 + i)}) ${opt}</p>
                `).join('') : ''}
                <p style="margin-top: 12px; padding: 10px; background: rgba(42, 199, 255, 0.1); border-radius: 6px; color: var(--primary);">
                    <strong>Answer:</strong> ${mcq.answer}
                </p>
                ${mcq.explanation ? `<p style="margin-top: 8px; color: var(--text-muted); font-size: 0.9rem;"><em>${mcq.explanation}</em></p>` : ''}
            `;
            mcqsContainer.appendChild(mcqDiv);
        });
    } else {
        mcqsContainer.innerHTML = '<p style="color: var(--text-muted);">No MCQs generated</p>';
    }

    // Display Short Answer Questions
    const shortContainer = document.getElementById('short-container');
    shortContainer.innerHTML = '';
    if (data.shortAnswer && data.shortAnswer.length > 0) {
        data.shortAnswer.forEach((question, index) => {
            const questionDiv = document.createElement('div');
            questionDiv.style.cssText = 'margin-bottom: 20px; padding: 15px; background: rgba(255,255,255,0.03); border-radius: 8px;';
            questionDiv.innerHTML = `
                <p style="color: var(--secondary); font-weight: 600;">${index + 1}. ${question}</p>
            `;
            shortContainer.appendChild(questionDiv);
        });
    } else {
        shortContainer.innerHTML = '<p style="color: var(--text-muted);">No short answer questions generated</p>';
    }

    // Display Long Answer Questions
    const longContainer = document.getElementById('long-container');
    longContainer.innerHTML = '';
    if (data.longAnswer && data.longAnswer.length > 0) {
        data.longAnswer.forEach((question, index) => {
            const questionDiv = document.createElement('div');
            questionDiv.style.cssText = 'margin-bottom: 20px; padding: 15px; background: rgba(255,255,255,0.03); border-radius: 8px;';
            questionDiv.innerHTML = `
                <p style="color: var(--accent); font-weight: 600;">${index + 1}. ${question}</p>
            `;
            longContainer.appendChild(questionDiv);
        });
    } else {
        longContainer.innerHTML = '<p style="color: var(--text-muted);">No long answer questions generated</p>';
    }

    // Display Summary Points
    const summaryContainer = document.getElementById('summary-container');
    summaryContainer.innerHTML = '';
    if (data.summaryPoints && data.summaryPoints.length > 0) {
        const ul = document.createElement('ul');
        ul.style.cssText = 'list-style: none; padding: 0;';
        data.summaryPoints.forEach(point => {
            const li = document.createElement('li');
            li.style.cssText = 'margin-bottom: 12px; padding-left: 25px; position: relative; color: var(--text-muted);';
            li.innerHTML = `<span style="position: absolute; left: 0; color: #4ade80;">•</span> ${point}`;
            ul.appendChild(li);
        });
        summaryContainer.appendChild(ul);
    } else {
        summaryContainer.innerHTML = '<p style="color: var(--text-muted);">No summary points generated</p>';
    }

    // Display Difficulty Breakdown
    const difficultyContainer = document.getElementById('difficulty-container');
    difficultyContainer.innerHTML = '';
    if (data.difficulty) {
        const levels = ['Easy', 'Medium', 'Hard'];
        levels.forEach(level => {
            if (data.difficulty[level.toLowerCase()]) {
                const levelDiv = document.createElement('div');
                levelDiv.style.cssText = 'margin-bottom: 15px;';
                const percentage = data.difficulty[level.toLowerCase()];
                levelDiv.innerHTML = `
                    <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                        <span style="font-weight: 600;">${level}</span>
                        <span style="color: var(--primary);">${percentage}%</span>
                    </div>
                    <div style="width: 100%; height: 8px; background: rgba(255,255,255,0.1); border-radius: 4px; overflow: hidden;">
                        <div style="width: ${percentage}%; height: 100%; background: linear-gradient(90deg, var(--primary), var(--secondary)); border-radius: 4px;"></div>
                    </div>
                `;
                difficultyContainer.appendChild(levelDiv);
            }
        });
    } else {
        difficultyContainer.innerHTML = '<p style="color: var(--text-muted);">No difficulty analysis available</p>';
    }

    // Scroll to results
    document.getElementById('results').scrollIntoView({ behavior: 'smooth' });
}
