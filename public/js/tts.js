// Text-to-Speech Functionality

let isTTSEnabled = false;
let synth = window.speechSynthesis;
let currentUtterance = null;

// Toggle TTS On/Off
// Toggle TTS On/Off
function toggleTTS() {
    isTTSEnabled = !isTTSEnabled;
    const ttsBtn = document.getElementById('tts-btn');

    if (isTTSEnabled) {
        if (ttsBtn) {
            ttsBtn.classList.remove('btn-outline');
            ttsBtn.classList.add('btn-primary');
            // Keep the icon as volume-2 (on)
        }
        speakText('Text to speech enabled');
    } else {
        if (ttsBtn) {
            ttsBtn.classList.remove('btn-primary');
            ttsBtn.classList.add('btn-outline');
        }
        stopSpeaking();
        // Silent toggle preferable for turning off? Or short confirm.
        // speakText('Text to speech disabled');
    }
}

// Speak Text Function
function speakText(text) {
    if (!isTTSEnabled && !text.includes('enabled') && !text.includes('disabled')) {
        return;
    }

    // Stop any ongoing speech
    synth.cancel();

    currentUtterance = new SpeechSynthesisUtterance(text);
    currentUtterance.rate = 1.0;
    currentUtterance.pitch = 1.0;
    currentUtterance.volume = 1.0;
    currentUtterance.lang = 'en-US';

    synth.speak(currentUtterance);
}

// Stop Speaking
function stopSpeaking() {
    synth.cancel();
}

// Read page content on click
document.addEventListener('click', (e) => {
    if (!isTTSEnabled) return;

    // Don't read if clicking buttons
    if (e.target.tagName === 'BUTTON' || e.target.tagName === 'A') {
        return;
    }

    // Read clicked text content
    let textToRead = '';

    if (e.target.classList.contains('glass-card')) {
        textToRead = e.target.innerText;
    } else if (e.target.closest('h1, h2, h3, h4, p')) {
        textToRead = e.target.closest('h1, h2, h3, h4, p').innerText;
    }

    if (textToRead && textToRead.length > 2) {
        speakText(textToRead);
    }
});

// Add speak button to cards
function addSpeakButtons() {
    if (!isTTSEnabled) return;

    document.querySelectorAll('.glass-card').forEach(card => {
        const hasButton = card.querySelector('.speak-btn');
        if (!hasButton) {
            const speakBtn = document.createElement('button');
            speakBtn.className = 'speak-btn';
            speakBtn.innerHTML = '🔊';
            speakBtn.style.cssText = 'position: absolute; top: 10px; right: 10px; background: rgba(42, 199, 255, 0.2); border: none; padding: 8px 12px; border-radius: 6px; cursor: pointer; font-size: 1.2rem;';
            speakBtn.onclick = (e) => {
                e.preventDefault();
                e.stopPropagation();
                speakText(card.innerText);
            };
            card.style.position = 'relative';
            card.appendChild(speakBtn);
        }
    });
}

// Listen for TTS toggle
setInterval(() => {
    if (isTTSEnabled && document.querySelectorAll('.speak-btn').length === 0) {
        addSpeakButtons();
    } else if (!isTTSEnabled) {
        document.querySelectorAll('.speak-btn').forEach(btn => btn.remove());
    }
}, 1000);
