// spa.js - Single Page Application Logic for Dashboard

const FADE_DURATION = 300;

function switchView(showId, hideId, callback) {
    const showEl = document.getElementById(showId);
    const hideEl = document.getElementById(hideId);

    if (hideEl.style.display === 'none') {
        // First load or already hidden
        showEl.style.display = 'block';
        showEl.classList.add('fade-in');
        if (callback) callback();
        return;
    }

    hideEl.classList.remove('fade-in');
    hideEl.classList.add('fade-out');

    setTimeout(() => {
        hideEl.style.display = 'none';
        hideEl.classList.remove('fade-out');

        showEl.style.display = 'block';
        showEl.classList.remove('fade-out');
        showEl.classList.add('fade-in');

        if (callback) callback();
    }, FADE_DURATION);
}

function loadFeature(event, url) {
    if (event) event.preventDefault();

    const frame = document.getElementById('feature-frame');

    // CRITICAL: Prevent dashboard from loading inside itself
    if (url.includes('dashboard.html')) {
        console.error('Cannot load dashboard.html in iframe. Use showDashboard() instead.');
        showDashboard(event);
        return;
    }

    // Check if we are already seeing this feature
    if (frame.style.display === 'block' && frame.getAttribute('src') === url) {
        return;
    }

    // Hide all other views with proper cleanup
    const researchView = document.getElementById('research-view');
    const dashboardView = document.getElementById('dashboard-view');

    if (researchView) {
        researchView.style.display = 'none';
        researchView.classList.remove('fade-in', 'fade-out');
    }

    if (dashboardView) {
        dashboardView.style.display = 'none';
        dashboardView.classList.remove('fade-in', 'fade-out');
    }

    // Show feature frame
    frame.style.display = 'block';
    frame.classList.remove('fade-out');
    frame.classList.add('fade-in');

    // Only reload if different URL
    const currentSrc = frame.getAttribute('src');
    if (!currentSrc || !currentSrc.includes(url)) {
        frame.src = url;
    }

    // Update Sidebar Active State
    updateActiveLink(event ? event.currentTarget : null);

    // Validate state: Ensure only feature frame is visible
    validateSingleViewActive('feature-frame');
}

// Debounce protection to prevent rapid successive calls
let isNavigating = false;

function showDashboard(event) {
    if (event) event.preventDefault();

    // Prevent rapid successive calls
    if (isNavigating) {
        console.log('Navigation already in progress, ignoring duplicate call');
        return;
    }
    isNavigating = true;

    const dashboard = document.getElementById('dashboard-view');
    const featureFrame = document.getElementById('feature-frame');
    const researchView = document.getElementById('research-view');

    // CRITICAL FIX: Complete iframe cleanup to prevent memory leaks and double rendering
    // Immediately clear src first
    if (featureFrame.src) {
        featureFrame.src = '';
    }

    // Force iframe content to unload (try/catch for CORS)
    try {
        if (featureFrame.contentWindow) {
            featureFrame.contentWindow.location.replace('about:blank');
        }
    } catch (e) {
        console.log('Iframe cleanup restricted by CORS policy');
    }

    // Hide all other views immediately with proper cleanup
    featureFrame.style.display = 'none';
    featureFrame.classList.remove('fade-in', 'fade-out');

    if (researchView) {
        researchView.style.display = 'none';
        researchView.classList.remove('fade-in', 'fade-out');
    }

    // Ensure dashboard is visible
    if (dashboard.style.display === 'block') {
        // Already visible, just ensure it's the active view
        if (!dashboard.classList.contains('fade-in')) {
            dashboard.classList.add('fade-in');
        }
    } else {
        // Show dashboard with animation
        dashboard.style.display = 'block';
        dashboard.classList.remove('fade-out');
        dashboard.classList.add('fade-in');
    }

    // Update Sidebar Active State
    updateActiveLink(document.getElementById('nav-dashboard'));

    // Validate state: Ensure only dashboard is visible
    validateSingleViewActive('dashboard-view');

    // Release the navigation lock after a short delay
    setTimeout(() => {
        isNavigating = false;
    }, 300);
}

function updateActiveLink(targetElement) {
    // Remove active class from all
    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));

    // Add to target
    if (targetElement) {
        targetElement.classList.add('active');
    }
}

// Initialize on page load to ensure correct state
function initializeSPA() {
    const dashboard = document.getElementById('dashboard-view');
    const featureFrame = document.getElementById('feature-frame');
    const researchView = document.getElementById('research-view');

    // Ensure dashboard is visible by default
    dashboard.style.display = 'block';
    featureFrame.style.display = 'none';
    if (researchView) researchView.style.display = 'none';

    // Set dashboard as active
    updateActiveLink(document.getElementById('nav-dashboard'));
}

// Run initialization when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeSPA);
} else {
    initializeSPA();
}

// Global function to be called from within iframes to navigate back
window.navigateFromFrame = function (destination) {
    if (destination === 'dashboard') {
        showDashboard(null);
    } else {
        loadFeature(null, destination);
    }
};

// State validation: Ensure only one view is active at a time
function validateSingleViewActive(activeViewId) {
    const views = {
        'dashboard-view': document.getElementById('dashboard-view'),
        'feature-frame': document.getElementById('feature-frame'),
        'research-view': document.getElementById('research-view')
    };

    let visibleCount = 0;
    for (const [id, element] of Object.entries(views)) {
        if (element && element.style.display === 'block') {
            visibleCount++;
            if (id !== activeViewId) {
                console.warn(`Multiple views active! Hiding ${id}`);
                element.style.display = 'none';
            }
        }
    }

    if (visibleCount > 1) {
        console.error('State validation failed: Multiple views were active simultaneously');
    }
}

// Listen for updates from iframes (e.g. XP gain)
window.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'USER_DATA_UPDATED') {
        if (typeof loadUserData === 'function') {
            loadUserData(); // Defined in dashboard.html
        }
    }
});
