// Learning Path Visualizer with D3.js
// Frontend-only implementation with localStorage

class LearningPathSystem {
    constructor() {
        this.currentSubject = 'mathematics';
        this.skillTrees = this.initializeSkillTrees();
        this.userProgress = this.getUserProgress();
        this.selectedNode = null;
        this.svg = null;
        this.zoom = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.renderSkillTree();
        this.updateStats();
        this.updateRecommendations();
    }

    initializeSkillTrees() {
        return {
            mathematics: {
                name: 'Mathematics',
                nodes: [
                    // Foundation
                    { id: 'math-basics', name: 'Basic Arithmetic', icon: '🔢', level: 1, x: 400, y: 50, prerequisites: [], description: 'Addition, subtraction, multiplication, division' },

                    // Algebra Path
                    { id: 'algebra-1', name: 'Algebra I', icon: '🔤', level: 2, x: 250, y: 150, prerequisites: ['math-basics'], description: 'Variables, equations, and functions' },
                    { id: 'algebra-2', name: 'Algebra II', icon: '📐', level: 3, x: 250, y: 250, prerequisites: ['algebra-1'], description: 'Quadratics, polynomials, and exponentials' },

                    // Geometry Path
                    { id: 'geometry', name: 'Geometry', icon: '📏', level: 2, x: 550, y: 150, prerequisites: ['math-basics'], description: 'Shapes, angles, and spatial reasoning' },
                    { id: 'trigonometry', name: 'Trigonometry', icon: '📐', level: 3, x: 550, y: 250, prerequisites: ['geometry', 'algebra-1'], description: 'Sin, cos, tan, and applications' },

                    // Calculus Path
                    { id: 'pre-calculus', name: 'Pre-Calculus', icon: '📊', level: 4, x: 400, y: 350, prerequisites: ['algebra-2', 'trigonometry'], description: 'Functions, limits, and continuity' },
                    { id: 'calculus-1', name: 'Calculus I', icon: '∫', level: 5, x: 300, y: 450, prerequisites: ['pre-calculus'], description: 'Derivatives and integrals' },
                    { id: 'calculus-2', name: 'Calculus II', icon: '∑', level: 6, x: 300, y: 550, prerequisites: ['calculus-1'], description: 'Series, sequences, and applications' },

                    // Advanced Topics
                    { id: 'linear-algebra', name: 'Linear Algebra', icon: '⊕', level: 5, x: 500, y: 450, prerequisites: ['algebra-2'], description: 'Matrices,vectors, and transformations' },
                    { id: 'statistics', name: 'Statistics', icon: '📈', level: 4, x: 100, y: 350, prerequisites: ['algebra-1'], description: 'Data analysis and probability' }
                ]
            },
            physics: {
                name: 'Physics',
                nodes: [
                    { id: 'mechanics-basics', name: 'Basic Mechanics', icon: '⚙️', level: 1, x: 400, y: 50, prerequisites: [], description: 'Motion, forces, and energy' },
                    { id: 'kinematics', name: 'Kinematics', icon: '🏃', level: 2, x: 250, y: 150, prerequisites: ['mechanics-basics'], description: 'Motion in one and two dimensions' },
                    { id: 'dynamics', name: 'Dynamics', icon: '💪', level: 3, x: 250, y: 250, prerequisites: ['kinematics'], description: "Newton's laws and applications" },
                    { id: 'energy-work', name: 'Work & Energy', icon: '⚡', level: 4, x: 250, y: 350, prerequisites: ['dynamics'], description: 'Conservation laws and power' },
                    { id: 'waves', name: 'Waves & Oscillations', icon: '🌊', level: 3, x: 550, y: 250, prerequisites: ['mechanics-basics'], description: 'Wave properties and phenomena' },
                    { id: 'electricity', name: 'Electricity', icon: '🔌', level: 4, x: 450, y: 350, prerequisites: ['mechanics-basics'], description: 'Charge, current, and circuits' },
                    { id: 'magnetism', name: 'Magnetism', icon: '🧲', level: 5, x: 450, y: 450, prerequisites: ['electricity'], description: 'Magnetic fields and forces' },
                    { id: 'optics', name: 'Optics', icon: '🔦', level: 5, x: 600, y: 450, prerequisites: ['waves'], description: 'Light, lenses and mirrors' },
                    { id: 'thermodynamics', name: 'Thermodynamics', icon: '🌡️', level: 6, x: 350, y: 550, prerequisites: ['energy-work'], description: 'Heat, temperature, and entropy' }
                ]
            },
            chemistry: {
                name: 'Chemistry',
                nodes: [
                    { id: 'chem-intro', name: 'Chemistry Basics', icon: '⚗️', level: 1, x: 400, y: 50, prerequisites: [], description: 'Matter, elements, and compounds' },
                    { id: 'atomic-structure', name: 'Atomic Structure', icon: '⚛️', level: 2, x: 300, y: 150, prerequisites: ['chem-intro'], description: 'Protons, neutrons, electrons' },
                    { id: 'periodic-table', name: 'Periodic Table', icon: '📊', level: 3, x: 300, y: 250, prerequisites: ['atomic-structure'], description: 'Element properties and trends' },
                    { id: 'bonding', name: 'Chemical Bonding', icon: '🔗', level: 4, x: 250, y: 350, prerequisites: ['periodic-table'], description: 'Ionic, covalent, and metallic bonds' },
                    { id: 'reactions', name: 'Chemical Reactions', icon: '💥', level: 3, x: 500, y: 250, prerequisites: ['chem-intro'], description: 'Reaction types and equations' },
                    { id: 'stoichiometry', name: 'Stoichiometry', icon: '⚖️', level: 4, x: 500, y: 350, prerequisites: ['reactions'], description: 'Mole calculations and conversions' },
                    { id: 'acids-bases', name: 'Acids & Bases', icon: '🧪', level: 5, x: 400, y: 450, prerequisites: ['reactions', 'bonding'], description: 'pH, titrations, and buffers' },
                    { id: 'organic-chem', name: 'Organic Chemistry', icon: '🧬', level: 6, x: 300, y: 550, prerequisites: ['bonding'], description: 'Hydrocarbons and functional groups' },
                    { id: 'equilibrium', name: 'Chemical Equilibrium', icon: '⚖️', level: 5, x: 550, y: 450, prerequisites: ['stoichiometry'], description: 'Le Chatelier\'s principle' }
                ]
            },
            'computer-science': {
                name: 'Computer Science',
                nodes: [
                    { id: 'cs-intro', name: 'Intro to Programming', icon: '💻', level: 1, x: 400, y: 50, prerequisites: [], description: 'Variables, loops, and conditionals' },
                    { id: 'data-structures', name: 'Data Structures', icon: '📚', level: 2, x: 250, y: 150, prerequisites: ['cs-intro'], description: 'Arrays, lists, stacks, queues' },
                    { id: 'algorithms', name: 'Algorithms', icon: '🧮', level: 3, x: 250, y: 250, prerequisites: ['data-structures'], description: 'Sorting, searching, complexity' },
                    { id: 'oop', name: 'Object-Oriented Programming', icon: '🎯', level: 2, x: 550, y: 150, prerequisites: ['cs-intro'], description: 'Classes, objects, inheritance' },
                    { id: 'databases', name: 'Databases', icon: '🗄️', level: 3, x: 550, y: 250, prerequisites: ['oop'], description: 'SQL, NoSQL, and data modeling' },
                    { id: 'web-dev', name: 'Web Development', icon: '🌐', level: 4, x: 400, y: 350, prerequisites: ['oop'], description: 'HTML, CSS, JavaScript' },
                    { id: 'backend', name: 'Backend Development', icon: '⚙️', level: 5, x: 300, y: 450, prerequisites: ['web-dev', 'databases'], description: 'APIs, servers, and frameworks' },
                    { id: 'frontend', name: 'Frontend Frameworks', icon: '🎨', level: 5, x: 500, y: 450, prerequisites: ['web-dev'], description: 'React, Vue, Angular' },
                    { id: 'ai-ml', name: 'AI & Machine Learning', icon: '🤖', level: 6, x: 400, y: 550, prerequisites: ['algorithms'], description: 'Neural networks and deep learning' }
                ]
            }
        };
    }

    setupEventListeners() {
        // Subject selector
        document.querySelectorAll('.subject-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.currentSubject = btn.dataset.subject;
                document.querySelectorAll('.subject-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.renderSkillTree();
                this.updateStats();
                this.updateRecommendations();
            });
        });

        // Zoom controls
        document.getElementById('zoom-in-btn').addEventListener('click', () => this.zoomIn());
        document.getElementById('zoom-out-btn').addEventListener('click', () => this.zoomOut());
        document.getElementById('reset-view-btn').addEventListener('click', () => this.resetView());

        // Action buttons
        document.getElementById('start-learning-btn')?.addEventListener('click', () => this.startLearning());
        document.getElementById('mark-complete-btn')?.addEventListener('click', () => this.markComplete());
    }

    getUserProgress() {
        const progress = localStorage.getItem('learningProgress');
        return progress ? JSON.parse(progress) : {
            mathematics: [],
            physics: [],
            chemistry: [],
            'computer-science': []
        };
    }

    saveProgress() {
        localStorage.setItem('learningProgress', JSON.stringify(this.userProgress));
    }

    isTopicCompleted(topicId) {
        return this.userProgress[this.currentSubject].includes(topicId);
    }

    isTopicAvailable(node) {
        if (node.prerequisites.length === 0) return true;
        return node.prerequisites.every(prereq => this.isTopicCompleted(prereq));
    }

    getNodeStatus(node) {
        if (this.isTopicCompleted(node.id)) return 'completed';
        if (this.isTopicAvailable(node)) return 'available';
        return 'locked';
    }

    renderSkillTree() {
        const container = document.getElementById('skill-tree-container');
        container.innerHTML = '';

        const width = container.clientWidth;
        const height = 600;

        // Create SVG
        const svg = d3.select('#skill-tree-container')
            .append('svg')
            .attr('width', width)
            .attr('height', height);

        // Add zoom behavior
        this.zoom = d3.zoom()
            .scaleExtent([0.5, 2])
            .on('zoom', (event) => {
                g.attr('transform', event.transform);
            });

        svg.call(this.zoom);

        const g = svg.append('g');

        const tree = this.skillTrees[this.currentSubject];
        const nodes = tree.nodes;

        // Draw links
        const links = [];
        nodes.forEach(node => {
            node.prerequisites.forEach(prereqId => {
                const prereqNode = nodes.find(n => n.id === prereqId);
                if (prereqNode) {
                    links.push({
                        source: prereqNode,
                        target: node,
                        completed: this.isTopicCompleted(prereqId) && this.isTopicCompleted(node.id)
                    });
                }
            });
        });

        g.selectAll('.link')
            .data(links)
            .enter()
            .append('path')
            .attr('class', d => `link ${d.completed ? 'completed' : ''}`)
            .attr('d', d => {
                const dx = d.target.x - d.source.x;
                const dy = d.target.y - d.source.y;
                return `M ${d.source.x},${d.source.y} 
                        C ${d.source.x},${d.source.y + dy / 2} 
                        ${d.target.x},${d.target.y - dy / 2} 
                        ${d.target.x},${d.target.y}`;
            });

        // Draw nodes
        const nodeGroups = g.selectAll('.node')
            .data(nodes)
            .enter()
            .append('g')
            .attr('class', d => `node ${this.getNodeStatus(d)}`)
            .attr('transform', d => `translate(${d.x}, ${d.y})`)
            .on('click', (event, d) => this.selectNode(d));

        nodeGroups.append('circle')
            .attr('r', 30)
            .attr('fill', d => {
                const status = this.getNodeStatus(d);
                if (status === 'completed') return '#10b981';
                if (status === 'available') return '#3b82f6';
                return '#6b7280';
            })
            .attr('stroke', d => {
                const status = this.getNodeStatus(d);
                if (status === 'completed') return '#059669';
                if (status === 'available') return '#2563eb';
                return '#4b5563';
            });

        nodeGroups.append('text')
            .attr('text-anchor', 'middle')
            .attr('dy', 5)
            .style('font-size', '20px')
            .text(d => d.icon);

        nodeGroups.append('text')
            .attr('text-anchor', 'middle')
            .attr('dy', 50)
            .style('font-size', '11px')
            .text(d => d.name);

        this.svg = svg;
    }

    selectNode(node) {
        this.selectedNode = node;
        this.showNodeDetails(node);
    }

    showNodeDetails(node) {
        document.getElementById('no-selection').style.display = 'none';
        document.getElementById('topic-details').style.display = 'block';

        const status = this.getNodeStatus(node);

        document.getElementById('topic-icon').textContent = node.icon;
        document.getElementById('topic-title').textContent = node.name;
        document.getElementById('topic-desc').textContent = node.description;

        const statusEl = document.getElementById('topic-status');
        statusEl.textContent = status;
        statusEl.className = `topic-status ${status}`;

        // Prerequisites
        const prereqList = document.getElementById('prerequisites-list');
        if (node.prerequisites.length > 0) {
            document.getElementById('prerequisites-section').style.display = 'block';
            prereqList.innerHTML = node.prerequisites.map(prereqId => {
                const prereqNode = this.skillTrees[this.currentSubject].nodes.find(n => n.id === prereqId);
                const completed = this.isTopicCompleted(prereqId);
                return `
                    <div class="prereq-item ${completed ? 'completed' : 'incomplete'}">
                        <span>${completed ? '✅' : '❌'}</span>
                        <span>${prereqNode.icon} ${prereqNode.name}</span>
                    </div>
                `;
            }).join('');
        } else {
            document.getElementById('prerequisites-section').style.display = 'none';
        }

        // Unlocks
        const unlocks = this.skillTrees[this.currentSubject].nodes.filter(n =>
            n.prerequisites.includes(node.id)
        );
        const unlocksList = document.getElementById('unlocks-list');
        if (unlocks.length > 0) {
            document.getElementById('unlocks-section').style.display = 'block';
            unlocksList.innerHTML = unlocks.map(unlock => `
                <div class="unlock-item">
                    <span>${unlock.icon}</span>
                    <span>${unlock.name}</span>
                </div>
            `).join('');
        } else {
            document.getElementById('unlocks-section').style.display = 'none';
        }

        // Resources
        const resources = [
            { name: 'Study Guide', type: 'PDF', icon: '📄', link: '#' },
            { name: 'Practice Quiz', type: 'Quiz', icon: '📝', link: 'quiz.html' },
            { name: 'Video Tutorial', type: 'Video', icon: '🎥', link: '#' }
        ];

        document.getElementById('resource-list').innerHTML = resources.map(resource => `
            <div class="resource-item">
                <div class="resource-info">
                    <span class="resource-icon">${resource.icon}</span>
                    <div>
                        <div class="resource-name">${resource.name}</div>
                        <div class="resource-type">${resource.type}</div>
                    </div>
                </div>
                <button class="btn btn-outline" style="padding: 0.5rem 1rem; font-size: 0.85rem;">View</button>
            </div>
        `).join('');

        // Action buttons
        const startBtn = document.getElementById('start-learning-btn');
        const completeBtn = document.getElementById('mark-complete-btn');
        const lockedBtn = document.getElementById('locked-info-btn');

        startBtn.style.display = 'none';
        completeBtn.style.display = 'none';
        lockedBtn.style.display = 'none';

        if (status === 'locked') {
            lockedBtn.style.display = 'block';
        } else if (status === 'available') {
            startBtn.style.display = 'block';
        } else if (status === 'completed') {
            completeBtn.textContent = '✓ Completed';
            completeBtn.style.display = 'block';
            completeBtn.disabled = true;
        }
    }

    startLearning() {
        if (this.selectedNode) {
            alert(`Starting learning: ${this.selectedNode.name}\\n\\nThis would navigate to the learning content.`);
            // In a real implementation, this would navigate to the learning content
        }
    }

    markComplete() {
        if (this.selectedNode && this.isTopicAvailable(this.selectedNode)) {
            this.userProgress[this.currentSubject].push(this.selectedNode.id);
            this.saveProgress();

            // Award XP andcoins
            if (window.gamificationManager) {
                window.gamificationManager.awardXP(50, `Completed ${this.selectedNode.name}`);
            }

            this.renderSkillTree();
            this.showNodeDetails(this.selectedNode);
            this.updateStats();
            this.updateRecommendations();

            this.showNotification(`✅ Completed: ${this.selectedNode.name}!`, 'success');
        }
    }

    updateStats() {
        const tree = this.skillTrees[this.currentSubject];
        const completed = tree.nodes.filter(n => this.isTopicCompleted(n.id)).length;
        const available = tree.nodes.filter(n => this.getNodeStatus(n) === 'available').length;
        const locked = tree.nodes.filter(n => this.getNodeStatus(n) === 'locked').length;

        document.getElementById('completed-topics').textContent = completed;
        document.getElementById('available-topics').textContent = available;
        document.getElementById('locked-topics').textContent = locked;
    }

    updateRecommendations() {
        const tree = this.skillTrees[this.currentSubject];
        const available = tree.nodes.filter(n =>
            this.getNodeStatus(n) === 'available' && !this.isTopicCompleted(n.id)
        );

        const container = document.getElementById('recommended-topics');
        if (available.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: var(--text-muted);">Great job! All available topics completed!</p>';
        } else {
            container.innerHTML = available.slice(0, 4).map(topic => `
                <div class="recommended-card" onclick="learningPath.selectNodeById('${topic.id}')">
                    <div class="recommended-card-icon">${topic.icon}</div>
                    <h4>${topic.name}</h4>
                    <p>Level ${topic.level}</p>
                </div>
            `).join('');
        }
    }

    selectNodeById(nodeId) {
        const node = this.skillTrees[this.currentSubject].nodes.find(n => n.id === nodeId);
        if (node) {
            this.selectNode(node);
            // Scroll to skill tree
            document.getElementById('skill-tree-container').scrollIntoView({ behavior: 'smooth' });
        }
    }

    zoomIn() {
        if (this.svg) {
            this.svg.transition().call(this.zoom.scaleBy, 1.3);
        }
    }

    zoomOut() {
        if (this.svg) {
            this.svg.transition().call(this.zoom.scaleBy, 0.7);
        }
    }

    resetView() {
        if (this.svg) {
            this.svg.transition().call(this.zoom.transform, d3.zoomIdentity);
        }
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
let learningPath;
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        learningPath = new LearningPathSystem();
        window.learningPath = learningPath;
    });
} else {
    learningPath = new LearningPathSystem();
    window.learningPath = learningPath;
}
