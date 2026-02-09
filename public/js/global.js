// Global State
// Global State
const API_URL = '/api';

// Auth Check
function checkAuth() {
    const token = localStorage.getItem('token');
    if (!token && !window.location.pathname.includes('login') && !window.location.pathname.includes('signup') && !window.location.pathname.includes('index')) {
        window.location.href = '/login.html';
    }
    return token;
}

// Logout - Redirects to landing page
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'index.html'; // Redirect to landing page instead of login
}

// Chatbot Logic
const initChatWidget = () => {
    // Prevent chatbot in iframes (Dashboard handles it)
    if (window.self !== window.top) return;

    // Inject Chat Widget if not present
    if (!document.getElementById('chatbot-btn')) {
        const chatWidgetHTML = `
        <div id="chatbot-btn" class="chatbot-btn">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
            </svg>
        </div>
        <div id="chatbot-panel" class="chatbot-panel">
            <div class="chat-header">
                <span style="font-weight: 600;">Edu Bot</span>
                <span id="close-chat" style="cursor: pointer;">✕</span>
            </div>
            <div id="chat-body" class="chat-body">
                <div class="chat-msg ai">Hello! I'm Edu Bot, your AI tutor. How can I help you learn today?</div>
            </div>
            <div class="chat-input-area">
                <input type="text" id="chat-input" class="chat-input" placeholder="Ask anything...">
                <button id="send-chat" class="btn btn-primary" style="padding: 8px 15px;">➤</button>
            </div>
        </div>`;
        document.body.insertAdjacentHTML('beforeend', chatWidgetHTML);
    }

    const chatBtn = document.getElementById('chatbot-btn');
    const chatPanel = document.getElementById('chatbot-panel');
    const closeChat = document.getElementById('close-chat');
    const sendChat = document.getElementById('send-chat');
    const chatInput = document.getElementById('chat-input');
    const chatBody = document.getElementById('chat-body');

    if (chatBtn && chatPanel) {
        chatBtn.onclick = () => {
            chatPanel.classList.toggle('active');
        };

        closeChat.onclick = () => {
            chatPanel.classList.remove('active');
        };

        // Send Message
        const sendMessage = async () => {
            const msg = chatInput.value.trim();
            if (!msg) return;

            // Add User Message
            appendMessage(msg, 'user');
            chatInput.value = '';

            // Loading indicator
            const loadingId = appendMessage('...', 'ai');

            try {
                const token = localStorage.getItem('token');
                const headers = { 'Content-Type': 'application/json' };
                if (token) headers['x-auth-token'] = token;

                const res = await fetch(`${API_URL}/chatbot/query`, {
                    method: 'POST',
                    headers,
                    body: JSON.stringify({ message: msg })
                });

                if (!res.ok) {
                    throw new Error(`Server error: ${res.status}`);
                }

                const data = await res.json();

                // Remove loading and add AI response
                const loadingEl = document.getElementById(loadingId);
                if (loadingEl) {
                    loadingEl.remove();
                }

                if (data.response) {
                    appendMessage(data.response, 'ai');
                } else if (data.error) {
                    appendMessage(`Error: ${data.error}`, 'ai');
                } else {
                    appendMessage('Sorry, I received an invalid response.', 'ai');
                }
            } catch (err) {
                console.error('Chatbot frontend error:', err);
                const loadingEl = document.getElementById(loadingId);
                if (loadingEl) {
                    loadingEl.innerText = "Error connecting to AI. Please try again.";
                }
            }
        };

        sendChat.onclick = sendMessage;
        chatInput.onkeypress = (e) => {
            if (e.key === 'Enter') sendMessage();
        };
    }
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initChatWidget);
} else {
    initChatWidget();
}

function appendMessage(text, sender) {
    const chatBody = document.getElementById('chat-body');
    const div = document.createElement('div');
    div.className = `chat-msg ${sender}`;
    div.innerText = text;
    const id = 'msg-' + Date.now();
    div.id = id;
    chatBody.appendChild(div);
    chatBody.scrollTop = chatBody.scrollHeight;
    return id;
}

// Particles Init (if library loaded)
if (window.particlesJS) {
    particlesJS.load('particles-js', 'assets/particles.json', function () {
        console.log('callback - particles.js config loaded');
    });
}
