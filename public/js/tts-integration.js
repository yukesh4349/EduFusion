// TTS Integration Module - Reusable Text-to-Speech functionality
// Uses Web Speech API for cross-browser text-to-speech

class TTSManager {
    constructor() {
        this.synth = window.speechSynthesis;
        this.utterance = null;
        this.isPlaying = false;
        this.isPaused = false;
        this.currentText = '';
        this.rate = 1.0; // Speech rate (0.5 to 2.0)
        this.highlightCallback = null;
    }

    // Check if TTS is supported
    isSupported() {
        return 'speechSynthesis' in window;
    }

    // Initialize TTS with text content
    setText(text) {
        this.currentText = text;
        this.stop(); // Stop any existing speech
    }

    // Start or resume speech
    play() {
        if (!this.isSupported()) {
            console.warn('Text-to-Speech is not supported in this browser');
            return false;
        }

        if (this.isPaused && this.utterance) {
            // Resume paused speech
            this.synth.resume();
            this.isPaused = false;
            this.isPlaying = true;
            return true;
        }

        // Create new utterance
        this.utterance = new SpeechSynthesisUtterance(this.currentText);
        this.utterance.rate = this.rate;
        this.utterance.pitch = 1.0;
        this.utterance.volume = 1.0;

        // Event handlers
        this.utterance.onstart = () => {
            this.isPlaying = true;
            this.onStart();
        };

        this.utterance.onend = () => {
            this.isPlaying = false;
            this.isPaused = false;
            this.onEnd();
        };

        this.utterance.onerror = (event) => {
            console.error('Speech synthesis error:', event);
            this.isPlaying = false;
            this.onError(event);
        };

        this.utterance.onboundary = (event) => {
            if (this.highlightCallback) {
                this.highlightCallback(event.charIndex, event.charLength);
            }
        };

        this.synth.speak(this.utterance);
        return true;
    }

    // Pause speech
    pause() {
        if (this.isPlaying && !this.isPaused) {
            this.synth.pause();
            this.isPaused = true;
            this.isPlaying = false;
            this.onPause();
        }
    }

    // Stop speech
    stop() {
        if (this.synth.speaking) {
            this.synth.cancel();
        }
        this.isPlaying = false;
        this.isPaused = false;
        this.onStop();
    }

    // Set speech rate
    setRate(rate) {
        this.rate = Math.max(0.5, Math.min(2.0, rate));
        if (this.isPlaying) {
            // Restart with new rate
            const wasPlaying = !this.isPaused;
            this.stop();
            if (wasPlaying) {
                this.play();
            }
        }
    }

    // Set highlight callback for word tracking
    setHighlightCallback(callback) {
        this.highlightCallback = callback;
    }

    // Callbacks - can be overridden
    onStart() {
        console.log('TTS started');
    }

    onEnd() {
        console.log('TTS ended');
    }

    onPause() {
        console.log('TTS paused');
    }

    onStop() {
        console.log('TTS stopped');
    }

    onError(event) {
        console.error('TTS error:', event);
    }

    getState() {
        return {
            isPlaying: this.isPlaying,
            isPaused: this.isPaused,
            rate: this.rate,
            supported: this.isSupported()
        };
    }
}

// Create UI controls for TTS
function createTTSControls(containerId, ttsManager) {
    const container = document.getElementById(containerId);
    if (!container) return null;

    if (!ttsManager.isSupported()) {
        container.innerHTML = `
            <div style="padding: 15px; background: rgba(251, 191, 36, 0.1); border-radius: 8px; border: 1px solid rgba(251, 191, 36, 0.3); color: #fbbf24;">
                <strong>⚠️ Text-to-Speech Not Supported</strong>
                <p style="margin-top: 5px; font-size: 0.9rem;">Your browser doesn't support TTS. Try using Chrome, Edge, or Safari for this feature.</p>
            </div>
        `;
        return null;
    }

    container.innerHTML = `
        <div class="tts-controls glass-card" style="padding: 15px; margin-bottom: 20px; display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
            <button id="tts-play-btn" class="btn btn-primary" style="padding: 8px 16px;">
                <span id="tts-play-icon">▶️</span> Play
            </button>
            <button id="tts-pause-btn" class="btn btn-outline" style="padding: 8px 16px;" disabled>
                ⏸️ Pause
            </button>
            <button id="tts-stop-btn" class="btn btn-outline" style="padding: 8px 16px;" disabled>
                ⏹️ Stop
            </button>
            <div style="display: flex; align-items: center; gap: 10px; margin-left: auto;">
                <label style="font-size: 0.9rem; color: var(--text-muted);">Speed:</label>
                <button id="tts-speed-05" class="btn btn-outline" style="padding: 6px 12px; font-size: 0.85rem;">0.5x</button>
                <button id="tts-speed-1" class="btn btn-outline" style="padding: 6px 12px; font-size: 0.85rem; border-color: var(--primary); color: var(--primary);">1x</button>
                <button id="tts-speed-15" class="btn btn-outline" style="padding: 6px 12px; font-size: 0.85rem;">1.5x</button>
                <button id="tts-speed-2" class="btn btn-outline" style="padding: 6px 12px; font-size: 0.85rem;">2x</button>
            </div>
        </div>
    `;

    // Attach event listeners
    const playBtn = document.getElementById('tts-play-btn');
    const pauseBtn = document.getElementById('tts-pause-btn');
    const stopBtn = document.getElementById('tts-stop-btn');

    playBtn.addEventListener('click', () => {
        if (ttsManager.isPaused) {
            ttsManager.play();
            playBtn.innerHTML = '<span id="tts-play-icon">▶️</span> Play';
            pauseBtn.disabled = false;
            stopBtn.disabled = false;
        } else {
            ttsManager.play();
            playBtn.innerHTML = '<span id="tts-play-icon">⏸️</span> Playing';
            pauseBtn.disabled = false;
            stopBtn.disabled = false;
        }
    });

    pauseBtn.addEventListener('click', () => {
        ttsManager.pause();
        playBtn.innerHTML = '<span id="tts-play-icon">▶️</span> Resume';
    });

    stopBtn.addEventListener('click', () => {
        ttsManager.stop();
        playBtn.innerHTML = '<span id="tts-play-icon">▶️</span> Play';
        pauseBtn.disabled = true;
        stopBtn.disabled = true;
    });

    // Speed buttons
    document.getElementById('tts-speed-05').addEventListener('click', () => {
        ttsManager.setRate(0.5);
        updateSpeedButtons(0.5);
    });
    document.getElementById('tts-speed-1').addEventListener('click', () => {
        ttsManager.setRate(1.0);
        updateSpeedButtons(1.0);
    });
    document.getElementById('tts-speed-15').addEventListener('click', () => {
        ttsManager.setRate(1.5);
        updateSpeedButtons(1.5);
    });
    document.getElementById('tts-speed-2').addEventListener('click', () => {
        ttsManager.setRate(2.0);
        updateSpeedButtons(2.0);
    });

    function updateSpeedButtons(rate) {
        document.querySelectorAll('[id^="tts-speed-"]').forEach(btn => {
            btn.style.borderColor = 'var(--glass-border)';
            btn.style.color = 'white';
        });
        const activeBtn = rate === 0.5 ? 'tts-speed-05' :
            rate === 1.0 ? 'tts-speed-1' :
                rate === 1.5 ? 'tts-speed-15' : 'tts-speed-2';
        const btn = document.getElementById(activeBtn);
        btn.style.borderColor = 'var(--primary)';
        btn.style.color = 'var(--primary)';
    }

    // Override callbacks
    ttsManager.onEnd = () => {
        playBtn.innerHTML = '<span id="tts-play-icon">▶️</span> Play';
        pauseBtn.disabled = true;
        stopBtn.disabled = true;
    };

    return ttsManager;
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { TTSManager, createTTSControls };
}
