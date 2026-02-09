document.getElementById('generate-btn').addEventListener('click', async () => {
    const topic = document.getElementById('topic').value.trim();
    if (!topic) return alert('Please enter a topic');

    // Show loading, hide mindmap
    document.getElementById('loading').style.display = 'block';
    document.getElementById('mindmap-container').style.display = 'none';

    try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/mindmap/generate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-auth-token': token
            },
            body: JSON.stringify({ topic })
        });
        const data = await res.json();

        renderMindmap(data.mindMap);

        // Hide loading, show mindmap
        document.getElementById('loading').style.display = 'none';
        document.getElementById('mindmap-container').style.display = 'block';
    } catch (err) {
        console.error(err);
        alert('Failed to generate mind map. Please try again.');
        document.getElementById('loading').style.display = 'none';
    }
});

function renderMindmap(data) {
    const elements = [];

    // Add center node
    elements.push({
        data: {
            id: 'center',
            label: data.center,
            type: 'center',
            description: 'Main Topic'
        }
    });

    // Add branches
    data.branches.forEach((branch, idx) => {
        const branchId = `branch-${idx}`;
        elements.push({
            data: {
                id: branchId,
                label: branch.title,
                type: 'branch',
                description: branch.description || 'Key concept'
            }
        });
        elements.push({
            data: {
                source: 'center',
                target: branchId
            }
        });

        // Add subnodes
        if (branch.subNodes && branch.subNodes.length > 0) {
            branch.subNodes.forEach((sub, subIdx) => {
                const subId = `sub-${idx}-${subIdx}`;
                elements.push({
                    data: {
                        id: subId,
                        label: sub,
                        type: 'leaf',
                        description: 'Detail'
                    }
                });
                elements.push({
                    data: {
                        source: branchId,
                        target: subId
                    }
                });
            });
        }
    });

    // Enhanced Cytoscape styling with gradients and animations
    const cy = cytoscape({
        container: document.getElementById('cy'),
        elements: elements,
        style: [
            {
                selector: 'node',
                style: {
                    'label': 'data(label)',
                    'text-valign': 'center',
                    'text-halign': 'center',
                    'text-wrap': 'wrap',
                    'text-max-width': '100px',
                    'font-size': '12px',
                    'font-weight': '600',
                    'color': '#ffffff',
                    'background-opacity': 1,
                    'border-width': 2,
                    'border-opacity': 0.8,
                    'width': 'label',
                    'height': 'label',
                    'padding': '12px',
                    'shape': 'roundrectangle',
                    'transition-property': 'background-color, border-color, width, height',
                    'transition-duration': '0.3s'
                }
            },
            {
                selector: 'node[type="center"]',
                style: {
                    'background-color': '#764ba2',
                    'border-color': '#9b59ff',
                    'font-size': '16px',
                    'width': '120px',
                    'height': '60px',
                    'shape': 'roundrectangle'
                }
            },
            {
                selector: 'node[type="branch"]',
                style: {
                    'background-color': '#3b82f6',
                    'border-color': '#2563eb',
                    'font-size': '14px'
                }
            },
            {
                selector: 'node[type="leaf"]',
                style: {
                    'background-color': '#10b981',
                    'border-color': '#059669',
                    'font-size': '11px'
                }
            },
            {
                selector: 'edge',
                style: {
                    'width': 2,
                    'line-color': 'rgba(155, 89, 255, 0.3)',
                    'target-arrow-color': 'rgba(155, 89, 255, 0.5)',
                    'target-arrow-shape': 'triangle',
                    'curve-style': 'bezier',
                    'transition-property': 'line-color, width',
                    'transition-duration': '0.3s'
                }
            },
            {
                selector: 'node:hover',
                style: {
                    'border-width': 3,
                    'border-color': '#fbbf24',
                    'z-index': 999
                }
            },
            {
                selector: 'edge:hover',
                style: {
                    'width': 3,
                    'line-color': 'rgba(155, 89, 255, 0.7)'
                }
            }
        ],
        layout: {
            name: 'breadthfirst',
            directed: true,
            spacingFactor: 1.5,
            animate: true,
            animationDuration: 800,
            animationEasing: 'ease-out'
        },
        minZoom: 0.5,
        maxZoom: 2,
        wheelSensitivity: 0.2
    });

    // Add tooltip on hover
    cy.on('mouseover', 'node', function (evt) {
        const node = evt.target;
        const description = node.data('description') || node.data('label');
        showTooltip(description, evt.renderedPosition);
    });

    cy.on('mouseout', 'node', function () {
        hideTooltip();
    });

    // Add click to focus with smooth animation
    cy.on('tap', 'node', function (evt) {
        const node = evt.target;
        cy.animate({
            fit: {
                eles: node.neighborhood(),
                padding: 50
            },
            duration: 500,
            easing: 'ease-out'
        });
    });
}

// Tooltip helpers
let tooltip = null;

function showTooltip(text, position) {
    if (!tooltip) {
        tooltip = document.createElement('div');
        tooltip.style.cssText = `
            position: fixed;
            background: rgba(15, 23, 42, 0.95);
            color: white;
            padding: 8px 12px;
            border-radius: 6px;
            font-size: 0.85rem;
            pointer-events: none;
            z-index: 10000;
            border: 1px solid rgba(155, 89, 255, 0.3);
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
        `;
        document.body.appendChild(tooltip);
    }
    tooltip.textContent = text;
    tooltip.style.left = (position.x + 10) + 'px';
    tooltip.style.top = (position.y - 30) + 'px';
    tooltip.style.display = 'block';
}

function hideTooltip() {
    if (tooltip) {
        tooltip.style.display = 'none';
    }
}

// Reset mind map view to initial state
function resetMindMapView() {
    if (window.currentCy) {
        window.currentCy.animate({
            fit: {
                eles: window.currentCy.elements(),
                padding: 50
            },
            zoom: 1,
            duration: 500,
            easing: 'ease-in-out'
        });
    }
}

