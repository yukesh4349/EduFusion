// Helper script to navigate back to dashboard from within iframes
function backToDashboard(event) {
    if (event) event.preventDefault();

    // Check if we're in an iframe
    if (window.parent && window.parent !== window && window.parent.showDashboard) {
        // We're in an iframe, call parent's showDashboard
        window.parent.showDashboard();
    } else {
        // We're not in an iframe, navigate directly
        window.location.href = 'dashboard.html';
    }

    return false;
}
