// Update coin balance in dashboard header
function updateDashboardCoins() {
    const coins = parseInt(localStorage.getItem('userCoins') || '100');
    const headerCoinBalance = document.getElementById('header-coin-balance');
    if (headerCoinBalance) {
        headerCoinBalance.textContent = coins;
    }
}

// Initialize coin display on dashboard load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', updateDashboardCoins);
} else {
    updateDashboardCoins();
}

// Update coin display whenever coins change
window.addEventListener('storage', (e) => {
    if (e.key === 'userCoins') {
        updateDashboardCoins();
    }
});

// Also listen for custom coin update events
window.addEventListener('coins-updated', updateDashboardCoins);
