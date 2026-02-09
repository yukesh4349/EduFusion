// Math Solver with Gemini Vision API
// Uses Gemini for both OCR and solving

class MathSolverSystem {
    constructor() {
        this.history = this.loadHistory();
        this.currentSolution = null;
        this.currentTab = 'photo';
        this.init();
    }

    init() {
        this.setupEventListeners();
    }

    loadHistory() {
        const history = localStorage.getItem('mathSolverHistory');
        return history ? JSON.parse(history) : [];
    }

    saveHistory() {
        localStorage.setItem('mathSolverHistory', JSON.stringify(this.history));
    }

    setupEventListeners() {
        //Tab switching
        document.querySelectorAll('.input-tab').forEach(btn => {
            btn.addEventListener('click', () => this.switchTab(btn.dataset.tab));
        });

        // Image upload
        document.getElementById('upload-btn').addEventListener('click', () => {
            document.getElementById('image-input').click();
        });

        document.getElementById('camera-btn').addEventListener('click', () => {
            const input = document.getElementById('image-input');
            input.setAttribute('capture', 'environment');
            input.click();
        });

        document.getElementById('image-input').addEventListener('change', (e) => {
            this.handleImageUpload(e);
        });

        document.getElementById('remove-image-btn').addEventListener('click', () => {
            this.removeImage();
        });

        // Solve button
        document.getElementById('solve-btn').addEventListener('click', () => this.solveProblem());

        // History
        document.getElementById('history-btn').addEventListener('click', () => this.showHistory());
        document.getElementById('close-history-btn')?.addEventListener('click', () => this.closeHistory());

        // Generate similar problems
        document.getElementById('generate-similar-btn')?.addEventListener('click', () => this.generateSimilarProblems());
    }

    switchTab(tab) {
        this.currentTab = tab;
        document.querySelectorAll('.input-tab').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-tab="${tab}"]`).classList.add('active');

        document.querySelectorAll('.tab-panel').forEach(panel => panel.classList.remove('active'));
        document.getElementById(`${tab}-tab`).classList.add('active');
    }

    handleImageUpload(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            this.currentImage = e.target.result;
            document.getElementById('preview-img').src = e.target.result;
            document.getElementById('upload-area').style.display = 'none';
            document.getElementById('image-preview').style.display = 'block';
        };
        reader.readAsDataURL(file);
    }

    removeImage() {
        this.currentImage = null;
        document.getElementById('image-input').value = '';
        document.getElementById('upload-area').style.display = 'block';
        document.getElementById('image-preview').style.display = 'none';
    }

    async solveProblem() {
        let equation = '';

        if (this.currentTab === 'photo') {
            if (!this.currentImage) {
                this.showNotification('⚠️ Please upload an image first!', 'error');
                return;
            }
            // Use Gemini Vision API to extract equation from image
            equation = await this.extractEquationFromImage(this.currentImage);
            if (!equation) return;
        } else {
            equation = document.getElementById('equation-input').value.trim();
            if (!equation) {
                this.showNotification('⚠️ Please enter an equation!', 'error');
                return;
            }
        }

        this.showLoading();

        try {
            const solution = await this.solveWithGemini(equation);
            this.displaySolution(equation, solution);

            // Save to history
            this.history.unshift({
                id: Date.now(),
                equation,
                solution,
                timestamp: new Date().toISOString()
            });
            if (this.history.length > 20) this.history = this.history.slice(0, 20);
            this.saveHistory();

            // Award XP
            if (window.gamificationManager) {
                window.gamificationManager.awardXP(30, 'Solved equation');
            }
        } catch (error) {
            console.error('Solve error:', error);
            this.showNotification('❌ Failed to solve. Please try again.', 'error');
        } finally {
            this.hideLoading();
        }
    }

    async extractEquationFromImage(imageData) {
        this.showLoading();
        try {
            const response = await fetch(`${API_URL}/chatbot/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-auth-token': localStorage.getItem('token')
                },
                body: JSON.stringify({
                    message: `Extract the mathematical equation or problem from this image. Return ONLY the equation/problem text, nothing else. If there are multiple equations, extract all of them.`,
                    imageData: imageData
                })
            });

            const data = await response.json();
            if (data.reply) {
                this.showNotification('✅ Equation extracted!', 'success');
                return data.reply.trim();
            }
            throw new Error('No equation extracted');
        } catch (error) {
            console.error('OCR error:', error);
            this.showNotification('❌ Failed to extract equation from image', 'error');
            return null;
        }
    }

    async solveWithGemini(equation) {
        const response = await fetch(`${API_URL}/chatbot/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-auth-token': localStorage.getItem('token')
            },
            body: JSON.stringify({
                message: `Solve this math problem step-by-step: ${equation}\\n\\nProvide:\\n1. Step-by-step solution (each step on a new line starting with "Step X:")\\n2. Final answer (on a line starting with "Answer:")\\n\\nBe clear and show all work.`
            })
        });

        const data = await response.json();
        return data.reply || 'Solution could not be generated';
    }

    displaySolution(equation, solutionText) {
        document.getElementById('empty-state').style.display = 'none';
        document.getElementById('solution-display').style.display = 'block';

        // Display equation
        document.getElementById('equation-render').textContent = equation;

        // Parse and display steps
        const lines = solutionText.split('\\n').filter(l => l.trim());
        const steps = lines.filter(l => l.toLowerCase().includes('step'));
        const answer = lines.find(l => l.toLowerCase().includes('answer:')) ||
            lines[lines.length - 1];

        const stepsContainer = document.getElementById('solution-steps');
        stepsContainer.innerHTML = steps.map((step, i) => `
            <div class="step-item">
                <div class="step-number">Step ${i + 1}</div>
                <div class="step-content">${step.replace(/step \\d+:/i, '').trim()}</div>
            </div>
        `).join('');

        document.getElementById('final-answer').textContent =
            answer.replace(/answer:/i, '').trim();

        this.currentSolution = { equation, solutionText };
    }

    async generateSimilarProblems() {
        if (!this.currentSolution) return;

        this.showLoading();
        try {
            const response = await fetch(`${API_URL}/chatbot/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-auth-token': localStorage.getItem('token')
                },
                body: JSON.stringify({
                    message: `Generate 3 similar practice problems to: "${this.currentSolution.equation}"\\n\\nMake them similar in difficulty but with different numbers. List them as:\\n1. [problem]\\n2. [problem]\\n3. [problem]`
                })
            });

            const data = await response.json();
            const problems = data.reply.split('\\n').filter(l => /^\\d+\\./.test(l.trim()));

            document.getElementById('similar-problems').innerHTML = problems.map(problem => `
                <div class="similar-problem-item" onclick="mathSolver.solveSimilar('${problem.replace(/'/g, "\\'")}')">
                    ${problem}
                </div>
            `).join('');

            this.showNotification('🎯 Practice problems generated!', 'success');
        } catch (error) {
            console.error('Generate error:', error);
        } finally {
            this.hideLoading();
        }
    }

    solveSimilar(problem) {
        const cleanProblem = problem.replace(/^\\d+\\.\\s*/, '');
        document.getElementById('equation-input').value = cleanProblem;
        this.switchTab('text');
        this.solveProblem();
    }

    showHistory() {
        document.getElementById('history-view').style.display = 'block';
        const historyList = document.getElementById('history-list');

        if (this.history.length === 0) {
            historyList.innerHTML = '<p style="text-align: center; color: var(--text-muted);">No solutions yet</p>';
            return;
        }

        historyList.innerHTML = this.history.map(item => `
            <div class="history-card" onclick="mathSolver.loadFromHistory('${item.id}')">
                <div style="font-weight: 700; margin-bottom: 0.5rem;">${item.equation}</div>
                <div style="font-size: 0.85rem; color: var(--text-muted);">
                    ${new Date(item.timestamp).toLocaleString()}
                </div>
            </div>
        `).join('');
    }

    closeHistory() {
        document.getElementById('history-view').style.display = 'none';
    }

    loadFromHistory(id) {
        const item = this.history.find(h => h.id == id);
        if (item) {
            this.displaySolution(item.equation, item.solution);
            this.closeHistory();
        }
    }

    insertSymbol(symbol) {
        const input = document.getElementById('equation-input');
        const start = input.selectionStart;
        const end = input.selectionEnd;
        const text = input.value;
        input.value = text.substring(0, start) + symbol + text.substring(end);
        input.focus();
        input.selectionStart = input.selectionEnd = start + symbol.length;
    }

    showLoading() {
        document.getElementById('loading-overlay').style.display = 'flex';
    }

    hideLoading() {
        document.getElementById('loading-overlay').style.display = 'none';
    }

    showNotification(message, type) {
        const notification = document.createElement('div');
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 80px;
            right: 20px;
            padding: 1rem 1.5rem;
            border-radius: 12px;
            color: white;
            font-weight: 600;
            z-index: 10001;
            animation: slideInRight 0.4s ease-out, fadeOut 0.3s ease 2.5s forwards;
            ${type === 'success'
                ? 'background: linear-gradient(135deg, rgba(16, 185, 129, 0.95), rgba(5, 150, 105, 0.95));'
                : 'background: linear-gradient(135deg, rgba(239, 68, 68, 0.95), rgba(220, 38, 38, 0.95));'
            }
        `;

        document.body.appendChild(notification);
        setTimeout(() => notification.remove(), 3000);
    }
}

// Initialize
let mathSolver;
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        mathSolver = new MathSolverSystem();
        window.mathSolver = mathSolver;
    });
} else {
    mathSolver = new MathSolverSystem();
    window.mathSolver = mathSolver;
}
