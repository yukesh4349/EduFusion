// Avatar Customization System - Frontend Only (LocalStorage)

class AvatarSystem {
    constructor() {
        this.shopItems = this.initializeShopItems();
        this.currentFilter = 'all';
        this.currentTab = 'shop';
        this.selectedItem = null;
        this.init();
    }

    init() {
        // Initialize coins if not exists
        if (localStorage.getItem('userCoins') === null) {
            localStorage.setItem('userCoins', '100'); // Starting coins
        }

        // Initialize inventory if not exists
        if (localStorage.getItem('userInventory') === null) {
            localStorage.setItem('userInventory', JSON.stringify([]));
        }

        // Initialize equipped avatar if not exists
        if (localStorage.getItem('equippedAvatar') === null) {
            const defaultAvatar = {
                hair: { color: '#8b5cf6', style: 'default' },
                head: { color: '#fbbf24' },
                body: { color: '#3b82f6' },
                accessory: null,
                background: { color: '#8b5cf6', opacity: 0.2 }
            };
            localStorage.setItem('equippedAvatar', JSON.stringify(defaultAvatar));
        }

        this.updateCoinDisplay();
        this.renderAvatar();
        this.renderShop();
        this.setupEventListeners();
    }

    initializeShopItems() {
        return [
            // Hair Styles
            { id: 'hair_purple', name: 'Purple Spikes', category: 'hair', price: 50, icon: '💜', rarity: 'common', color: '#8b5cf6', style: 'spikes' },
            { id: 'hair_blue', name: 'Blue Wave', category: 'hair', price: 75, icon: '💙', rarity: 'rare', color: '#3b82f6', style: 'wave' },
            { id: 'hair_pink', name: 'Pink Curls', category: 'hair', price: 100, icon: '💗', rarity: 'epic', color: '#ec4899', style: 'curls' },
            { id: 'hair_gold', name: 'Golden Crown', category: 'hair', price: 200, icon: '👑', rarity: 'legendary', color: '#fbbf24', style: 'crown' },

            // Body Colors
            { id: 'body_blue', name: 'Ocean Blue', category: 'body', price: 30, icon: '💙', rarity: 'common', color: '#3b82f6' },
            { id: 'body_green', name: 'Forest Green', category: 'body', price: 50, icon: '💚', rarity: 'rare', color: '#10b981' },
            { id: 'body_purple', name: 'Royal Purple', category: 'body', price: 75, icon: '💜', rarity: 'epic', color: '#8b5cf6' },
            { id: 'body_rainbow', name: 'Rainbow Aura', category: 'body', price: 150, icon: '🌈', rarity: 'legendary', color: '#gradient' },

            // Accessories
            { id: 'acc_glasses', name: 'Cool Glasses', category: 'accessories', price: 60, icon: '🕶️', rarity: 'common', svg: 'glasses' },
            { id: 'acc_hat', name: 'Wizard Hat', category: 'accessories', price: 120, icon: '🎩', rarity: 'rare', svg: 'hat' },
            { id: 'acc_star', name: 'Star Badge', category: 'accessories', price: 100, icon: '⭐', rarity: 'epic', svg: 'star' },
            { id: 'acc_crown', name: 'King Crown', category: 'accessories', price: 250, icon: '👑', rarity: 'legendary', svg: 'crown' },

            // Backgrounds
            { id: 'bg_purple', name: 'Purple Glow', category: 'backgrounds', price: 40, icon: '💜', rarity: 'common', color: '#8b5cf6', opacity: 0.3 },
            { id: 'bg_blue', name: 'Blue Sky', category: 'backgrounds', price: 60, icon: '💙', rarity: 'rare', color: '#3b82f6', opacity: 0.3 },
            { id: 'bg_sunset', name: 'Sunset Vibes', category: 'backgrounds', price: 100, icon: '🌅', rarity: 'epic', color: '#f59e0b', opacity: 0.3 },
            { id: 'bg_space', name: 'Cosmic Space', category: 'backgrounds', price: 180, icon: '🌌', rarity: 'legendary', color: '#1f2937', opacity: 0.5 }
        ];
    }

    setupEventListeners() {
        // Tab switching
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.switchTab(btn.dataset.tab);
            });
        });

        // Category filtering
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.currentFilter = btn.dataset.category;
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                if (this.currentTab === 'shop') {
                    this.renderShop();
                } else {
                    this.renderInventory();
                }
            });
        });

        // Save avatar button
        document.getElementById('save-avatar-btn').addEventListener('click', () => {
            this.saveAvatar();
        });

        // Modal buttons
        document.getElementById('confirm-purchase-btn').addEventListener('click', () => {
            this.confirmPurchase();
        });

        document.getElementById('cancel-purchase-btn').addEventListener('click', () => {
            this.closeModal();
        });
    }

    switchTab(tab) {
        this.currentTab = tab;
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-tab="${tab}"]`).classList.add('active');

        document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
        document.getElementById(`${tab}-tab`).classList.add('active');

        if (tab === 'shop') {
            this.renderShop();
        } else {
            this.renderInventory();
        }
    }

    renderShop() {
        const grid = document.getElementById('shop-items-grid');
        const inventory = this.getUserInventory();
        const equipped = this.getEquippedAvatar();

        let filteredItems = this.shopItems;
        if (this.currentFilter !== 'all') {
            filteredItems = this.shopItems.filter(item => item.category === this.currentFilter);
        }

        grid.innerHTML = filteredItems.map(item => {
            const owned = inventory.includes(item.id);
            const isEquipped = this.isItemEquipped(item, equipped);

            return `
                <div class="item-card ${owned ? 'owned' : ''} ${isEquipped ? 'equipped' : ''}" data-item-id="${item.id}">
                    ${isEquipped ? '<div class="equipped-badge">✓</div>' : ''}
                    <span class="item-icon">${item.icon}</span>
                    <h4>${item.name}</h4>
                    <span class="item-rarity rarity-${item.rarity}">${item.rarity}</span>
                    <div class="item-price">🪙 ${item.price}</div>
                    ${owned
                    ? `<button onclick="avatarSystem.equipItem('${item.id}')">${isEquipped ? 'Equipped' : 'Equip'}</button>`
                    : `<button onclick="avatarSystem.purchaseItem('${item.id}')">Buy</button>`
                }
                </div>
            `;
        }).join('');
    }

    renderInventory() {
        const grid = document.getElementById('inventory-items-grid');
        const inventory = this.getUserInventory();
        const equipped = this.getEquippedAvatar();

        let ownedItems = this.shopItems.filter(item => inventory.includes(item.id));

        if (this.currentFilter !== 'all') {
            ownedItems = ownedItems.filter(item => item.category === this.currentFilter);
        }

        if (ownedItems.length === 0) {
            grid.innerHTML = '<p style="text-align: center; color: rgba(255,255,255,0.6); grid-column: 1/-1;">No items in wardrobe yet. Visit the shop!</p>';
            return;
        }

        grid.innerHTML = ownedItems.map(item => {
            const isEquipped = this.isItemEquipped(item, equipped);

            return `
                <div class="item-card owned ${isEquipped ? 'equipped' : ''}" data-item-id="${item.id}">
                    ${isEquipped ? '<div class="equipped-badge">✓</div>' : ''}
                    <span class="item-icon">${item.icon}</span>
                    <h4>${item.name}</h4>
                    <span class="item-rarity rarity-${item.rarity}">${item.rarity}</span>
                    <button onclick="avatarSystem.equipItem('${item.id}')">${isEquipped ? 'Equipped' : 'Equip'}</button>
                </div>
            `;
        }).join('');
    }

    isItemEquipped(item, equipped) {
        if (item.category === 'hair') {
            return equipped.hair && (equipped.hair.color === item.color || equipped.hair.style === item.style);
        } else if (item.category === 'body') {
            return equipped.body && equipped.body.color === item.color;
        } else if (item.category === 'accessories') {
            return equipped.accessory === item.svg;
        } else if (item.category === 'backgrounds') {
            return equipped.background && equipped.background.color === item.color;
        }
        return false;
    }

    purchaseItem(itemId) {
        const item = this.shopItems.find(i => i.id === itemId);
        const coins = this.getUserCoins();

        if (coins < item.price) {
            this.showNotification('❌ Not enough coins!', 'error');
            return;
        }

        this.selectedItem = item;
        document.getElementById('purchase-message').textContent =
            `Buy "${item.name}" for ${item.price} coins?`;
        document.getElementById('purchase-modal').style.display = 'flex';
    }

    confirmPurchase() {
        const item = this.selectedItem;
        const coins = this.getUserCoins();

        // Deduct coins
        const newBalance = coins - item.price;
        localStorage.setItem('userCoins', newBalance.toString());

        // Add to inventory
        const inventory = this.getUserInventory();
        inventory.push(item.id);
        localStorage.setItem('userInventory', JSON.stringify(inventory));

        this.updateCoinDisplay();
        this.renderShop();
        this.closeModal();

        this.showNotification(`✨ Purchased ${item.name}!`, 'success');
    }

    equipItem(itemId) {
        const item = this.shopItems.find(i => i.id === itemId);
        const equipped = this.getEquippedAvatar();

        if (item.category === 'hair') {
            equipped.hair = { color: item.color, style: item.style };
        } else if (item.category === 'body') {
            equipped.body = { color: item.color };
        } else if (item.category === 'accessories') {
            equipped.accessory = item.svg;
        } else if (item.category === 'backgrounds') {
            equipped.background = { color: item.color, opacity: item.opacity };
        }

        localStorage.setItem('equippedAvatar', JSON.stringify(equipped));
        this.renderAvatar();

        if (this.currentTab === 'shop') {
            this.renderShop();
        } else {
            this.renderInventory();
        }

        this.showNotification(`✓ Equipped ${item.name}!`, 'success');
    }

    renderAvatar() {
        const equipped = this.getEquippedAvatar();

        // Update background
        const bgCircle = document.getElementById('bg-circle');
        bgCircle.setAttribute('fill', equipped.background.color);
        bgCircle.setAttribute('opacity', equipped.background.opacity);

        // Update hair
        const hair = document.getElementById('avatar-hair');
        hair.setAttribute('fill', equipped.hair.color);

        // Update body
        const body = document.getElementById('avatar-body');
        if (equipped.body.color === '#gradient') {
            body.setAttribute('fill', 'url(#rainbow-gradient)');
            // Add gradient definition if not exists
            const svg = document.getElementById('avatar-svg');
            if (!document.getElementById('rainbow-gradient')) {
                const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
                defs.innerHTML = `
                    <linearGradient id="rainbow-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" style="stop-color:#8b5cf6;stop-opacity:1" />
                        <stop offset="50%" style="stop-color:#3b82f6;stop-opacity:1" />
                        <stop offset="100%" style="stop-color:#10b981;stop-opacity:1" />
                    </linearGradient>
                `;
                svg.insertBefore(defs, svg.firstChild);
            }
        } else {
            body.setAttribute('fill', equipped.body.color);
        }

        // Update head color
        const head = document.getElementById('avatar-head');
        head.setAttribute('fill', equipped.head.color);

        // Update accessory
        const accessoryGroup = document.getElementById('avatar-accessory');
        accessoryGroup.innerHTML = '';

        if (equipped.accessory) {
            if (equipped.accessory === 'glasses') {
                accessoryGroup.innerHTML = `
                    <rect x="80" y="73" width="18" height="8" fill="none" stroke="#1f2937" stroke-width="2" rx="3"/>
                    <rect x="102" y="73" width="18" height="8" fill="none" stroke="#1f2937" stroke-width="2" rx="3"/>
                    <line x1="98" y1="77" x2="102" y2="77" stroke="#1f2937" stroke-width="2"/>
                `;
            } else if (equipped.accessory === 'hat') {
                accessoryGroup.innerHTML = `
                    <path d="M 70 55 L 100 30 L 130 55 L 125 60 L 75 60 Z" fill="#1f2937"/>
                    <ellipse cx="100" cy="60" rx="33" ry="5" fill="#1f2937"/>
                `;
            } else if (equipped.accessory === 'star') {
                accessoryGroup.innerHTML = `
                    <path d="M 100 55 L 103 63 L 111 63 L 105 68 L 107 76 L 100 71 L 93 76 L 95 68 L 89 63 L 97 63 Z" fill="#fbbf24"/>
                `;
            } else if (equipped.accessory === 'crown') {
                accessoryGroup.innerHTML = `
                    <path d="M 70 50 L 75 40 L 85 48 L 100 38 L 115 48 L 125 40 L 130 50 L 100 50 Z" fill="#fbbf24" stroke="#f59e0b" stroke-width="2"/>
                `;
            }
        }
    }

    saveAvatar() {
        this.showNotification('💾 Avatar saved successfully!', 'success');

        // Update avatar in dashboard if user data exists
        if (window.currentUser) {
            // This would sync with backend in a full implementation
            console.log('Avatar saved to profile');
        }
    }

    getUserCoins() {
        return parseInt(localStorage.getItem('userCoins') || '0');
    }

    getUserInventory() {
        return JSON.parse(localStorage.getItem('userInventory') || '[]');
    }

    getEquippedAvatar() {
        return JSON.parse(localStorage.getItem('equippedAvatar'));
    }

    updateCoinDisplay() {
        const balance = this.getUserCoins();
        const coinBalanceEl = document.getElementById('coin-balance');
        if (coinBalanceEl) {
            coinBalanceEl.textContent = balance;
        }

        // Dispatch event for dashboard sync
        window.dispatchEvent(new CustomEvent('coins-updated', { detail: { balance } }));
    }

    closeModal() {
        document.getElementById('purchase-modal').style.display = 'none';
        this.selectedItem = null;
    }

    showNotification(message, type) {
        const notification = document.createElement('div');
        notification.className = 'avatar-notification';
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

    // Method to award coins (called from gamification system)
    awardCoins(amount, reason) {
        const currentCoins = this.getUserCoins();
        const newBalance = currentCoins + amount;
        localStorage.setItem('userCoins', newBalance.toString());
        this.updateCoinDisplay();

        this.showNotification(`+${amount} 🪙 ${reason}`, 'success');
    }
}

// Initialize avatar system
let avatarSystem;
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        avatarSystem = new AvatarSystem();
        window.avatarSystem = avatarSystem;
    });
} else {
    avatarSystem = new AvatarSystem();
    window.avatarSystem = avatarSystem;
}
