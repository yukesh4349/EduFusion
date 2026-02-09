// Smart Notes System with Gemini AI Integration
// Frontend implementation with localStorage

class SmartNotesSystem {
    constructor() {
        this.notes = this.loadNotes();
        this.currentNote = null;
        this.currentView = 'list';
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.renderNotesList();
        this.updateStats();
    }

    loadNotes() {
        const notes = localStorage.getItem('smartNotes');
        return notes ? JSON.parse(notes) : [];
    }

    saveNotes() {
        localStorage.setItem('smartNotes', JSON.stringify(this.notes));
    }

    setupEventListeners() {
        // View switching
        document.getElementById('new-note-btn').addEventListener('click', () => this.createNewNote());
        document.getElementById('my-notes-btn').addEventListener('click', () => this.showNotesList());

        // Note editing
        document.getElementById('save-note-btn').addEventListener('click', () => this.saveCurrentNote());
        document.getElementById('cancel-btn').addEventListener('click', () => this.showNotesList());

        // AI features
        document.getElementById('ai-summarize-btn').addEventListener('click', () => this.aiSummarize());
        document.getElementById('get-suggestions-btn').addEventListener('click', () => this.getAISuggestions());

        // Export
        document.getElementById('export-btn').addEventListener('click', () => this.showExportModal());
        document.getElementById('close-export-modal').addEventListener('click', () => this.closeExportModal());
        document.getElementById('export-pdf-btn').addEventListener('click', () => this.exportNote('pdf'));
        document.getElementById('export-markdown-btn').addEventListener('click', () => this.exportNote('markdown'));
        document.getElementById('export-txt-btn').addEventListener('click', () => this.exportNote('txt'));

        // Real-time stats update
        ['notes-area', 'cues-area', 'summary-area'].forEach(id => {
            document.getElementById(id).addEventListener('input', () => this.updateStats());
        });
    }

    createNewNote() {
        this.currentNote = {
            id: Date.now().toString(),
            title: '',
            subject: '',
            topic: '',
            cues: '',
            notes: '',
            summary: '',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        this.showNoteEditor();
    }

    showNoteEditor(note = null) {
        if (note) {
            this.currentNote = note;
        }

        document.getElementById('notes-list-view').style.display = 'none';
        document.getElementById('note-editor-view').style.display = 'grid';

        // Populate fields
        document.getElementById('note-title').value = this.currentNote.title || '';
        document.getElementById('note-subject').value = this.currentNote.subject || '';
        document.getElementById('note-topic').value = this.currentNote.topic || '';
        document.getElementById('cues-area').value = this.currentNote.cues || '';
        document.getElementById('notes-area').value = this.currentNote.notes || '';
        document.getElementById('summary-area').value = this.currentNote.summary || '';

        // Update date
        const date = new Date(this.currentNote.createdAt);
        document.getElementById('note-date').textContent = date.toLocaleDateString();

        this.updateStats();
        this.updateRelatedMaterials();
    }

    showNotesList() {
        document.getElementById('note-editor-view').style.display = 'none';
        document.getElementById('notes-list-view').style.display = 'block';
        this.renderNotesList();
    }

    renderNotesList() {
        const grid = document.getElementById('notes-grid');

        if (this.notes.length === 0) {
            grid.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--text-muted);">
                    <div style="font-size: 4rem; margin-bottom: 1rem;">📝</div>
                    <h3>No notes yet</h3>
                    <p>Create your first note to get started!</p>
                    <button onclick="notesSystem.createNewNote()" class="btn btn-primary" style="margin-top: 1rem;">Create Note</button>
                </div>
            `;
            return;
        }

        grid.innerHTML = this.notes.map(note => `
            <div class="note-card" onclick="notesSystem.editNote('${note.id}')">
                <div class="note-card-header">
                    <div class="note-card-title">${note.title || 'Untitled Note'}</div>
                    <div class="note-card-meta">
                        ${note.subject ? `<span>📚 ${note.subject}</span>` : ''}
                        ${note.topic ? `<span>📖 ${note.topic}</span>` : ''}
                    </div>
                </div>
                <div class="note-card-preview">${this.getPreview(note)}</div>
                <div class="note-card-footer">
                    <span style="font-size: 0.8rem; color: var(--text-muted);">
                        ${new Date(note.updatedAt).toLocaleDateString()}
                    </span>
                    <div class="note-card-actions">
                        <button onclick="event.stopPropagation(); notesSystem.deleteNote('${note.id}')" title="Delete">🗑️</button>
                        <button onclick="event.stopPropagation(); notesSystem.duplicateNote('${note.id}')" title="Duplicate">📋</button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    getPreview(note) {
        const preview = note.notes || note.cues || note.summary || 'No content';
        return preview.substring(0, 150) + (preview.length > 150 ? '...' : '');
    }

    editNote(noteId) {
        const note = this.notes.find(n => n.id === noteId);
        if (note) {
            this.showNoteEditor(note);
        }
    }

    saveCurrentNote() {
        if (!this.currentNote) return;

        // Get current values
        this.currentNote.title = document.getElementById('note-title').value;
        this.currentNote.subject = document.getElementById('note-subject').value;
        this.currentNote.topic = document.getElementById('note-topic').value;
        this.currentNote.cues = document.getElementById('cues-area').value;
        this.currentNote.notes = document.getElementById('notes-area').value;
        this.currentNote.summary = document.getElementById('summary-area').value;
        this.currentNote.updatedAt = new Date().toISOString();

        // Check if note exists
        const index = this.notes.findIndex(n => n.id === this.currentNote.id);
        if (index >= 0) {
            this.notes[index] = this.currentNote;
        } else {
            this.notes.push(this.currentNote);
        }

        this.saveNotes();
        this.showNotification('💾 Note saved successfully!', 'success');

        // Award XP
        if (window.gamificationManager) {
            window.gamificationManager.awardXP(20, 'Note saved');
        }
    }

    deleteNote(noteId) {
        if (confirm('Are you sure you want to delete this note?')) {
            this.notes = this.notes.filter(n => n.id !== noteId);
            this.saveNotes();
            this.renderNotesList();
            this.showNotification('🗑️ Note deleted', 'success');
        }
    }

    duplicateNote(noteId) {
        const note = this.notes.find(n => n.id === noteId);
        if (note) {
            const duplicate = {
                ...note,
                id: Date.now().toString(),
                title: `${note.title} (Copy)`,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            this.notes.push(duplicate);
            this.saveNotes();
            this.renderNotesList();
            this.showNotification('📋 Note duplicated', 'success');
        }
    }

    async aiSummarize() {
        const notesContent = document.getElementById('notes-area').value;
        const cuesContent = document.getElementById('cues-area').value;

        if (!notesContent && !cuesContent) {
            this.showNotification('⚠️ Please write some notes first!', 'error');
            return;
        }

        this.showLoading();

        try {
            const response = await fetch(`${API_URL}/chatbot/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-auth-token': localStorage.getItem('token')
                },
                body: JSON.stringify({
                    message: `Please create a concise summary of these notes in 2-3 sentences:\n\nNotes: ${notesContent}\n\nKey Questions: ${cuesContent}\n\nProvide only the summary, nothing else.`
                })
            });

            const data = await response.json();

            if (data.reply) {
                document.getElementById('summary-area').value = data.reply;
                this.showNotification('✨ AI summary generated!', 'success');
                this.updateStats();
            } else {
                throw new Error('No response from AI');
            }
        } catch (error) {
            console.error('AI Summarization error:', error);
            this.showNotification('❌ Failed to generate summary. Please try again.', 'error');
        } finally {
            this.hideLoading();
        }
    }

    async getAISuggestions() {
        const notesContent = document.getElementById('notes-area').value;
        const subject = document.getElementById('note-subject').value;

        if (!notesContent) {
            this.showNotification('⚠️ Please write some notes first!', 'error');
            return;
        }

        this.showLoading();

        try {
            const response = await fetch(`${API_URL}/chatbot/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-auth-token': localStorage.getItem('token')
                },
                body: JSON.stringify({
                    message: `Based on these notes about ${subject || 'this topic'}, provide 3 brief study tips or insights (each in one sentence):\n\n${notesContent}\n\nFormat as numbered list (1., 2., 3.).`
                })
            });

            const data = await response.json();

            if (data.reply) {
                const suggestions = data.reply.split('\\n').filter(line => line.trim());
                document.getElementById('ai-suggestions').innerHTML = suggestions.map(suggestion => `
                    <div class="suggestion-item">
                        <div class="suggestion-text">${suggestion}</div>
                    </div>
                `).join('');
                this.showNotification('🤖 AI suggestions generated!', 'success');
            } else {
                throw new Error('No response from AI');
            }
        } catch (error) {
            console.error('AI Suggestions error:', error);
            document.getElementById('ai-suggestions').innerHTML = `
                <p class="empty-state-text">Failed to generate suggestions. Please try again.</p>
            `;
        } finally {
            this.hideLoading();
        }
    }

    updateRelatedMaterials() {
        const relatedContainer = document.getElementById('related-materials');
        const subject = this.currentNote.subject;
        const topic = this.currentNote.topic;

        if (!subject && !topic) {
            relatedContainer.innerHTML = `
                <p class="empty-state-text">Add subject/topic to find related materials</p>
            `;
            return;
        }

        // Simulate related materials
        relatedContainer.innerHTML = `
            <div class="related-item" onclick="window.location.href='quiz.html'">
                <strong>📝 Practice Quiz</strong>
                <p style="font-size: 0.85rem; color: var(--text-muted); margin-top: 0.3rem;">
                    Test your knowledge on ${topic || subject}
                </p>
            </div>
            <div class="related-item" onclick="window.location.href='flashcards.html'">
                <strong>🃏 Flashcards</strong>
                <p style="font-size: 0.85rem; color: var(--text-muted); margin-top: 0.3rem;">
                    Create flashcards from this topic
                </p>
            </div>
            <div class="related-item" onclick="window.location.href='deepdive.html'">
                <strong>🎯 Deep Dive</strong>
                <p style="font-size: 0.85rem; color: var(--text-muted); margin-top: 0.3rem;">
                    Learn more about ${subject || topic}
                </p>
            </div>
        `;
    }

    updateStats() {
        const notesContent = document.getElementById('notes-area')?.value || '';
        const cuesContent = document.getElementById('cues-area')?.value || '';
        const summaryContent = document.getElementById('summary-area')?.value || '';

        const allText = notesContent + ' ' + cuesContent + ' ' + summaryContent;
        const wordCount = allText.trim().split(/\\s+/).filter(word => word.length > 0).length;
        const charCount = allText.length;
        const readTime = Math.ceil(wordCount / 200); // Average reading speed: 200 words/min

        if (document.getElementById('word-count')) {
            document.getElementById('word-count').textContent = wordCount;
            document.getElementById('char-count').textContent = charCount;
            document.getElementById('read-time').textContent = `${readTime} min`;
        }
    }

    showExportModal() {
        document.getElementById('export-modal').style.display = 'flex';
    }

    closeExportModal() {
        document.getElementById('export-modal').style.display = 'none';
    }

    exportNote(format) {
        if (!this.currentNote) return;

        const title = this.currentNote.title || 'Untitled Note';
        const subject = this.currentNote.subject || '';
        const topic = this.currentNote.topic || '';
        const cues = this.currentNote.cues || '';
        const notes = this.currentNote.notes || '';
        const summary = this.currentNote.summary || '';
        const date = new Date(this.currentNote.createdAt).toLocaleDateString();

        let content = '';
        let filename = title.replace(/[^a-z0-9]/gi, '_').toLowerCase();

        if (format === 'markdown') {
            content = `# ${title}\\n\\n`;
            if (subject) content += `**Subject:** ${subject}\\n`;
            if (topic) content += `**Topic:** ${topic}\\n`;
            content += `**Date:** ${date}\\n\\n`;
            content += `## Cues & Questions\\n\\n${cues}\\n\\n`;
            content += `## Notes\\n\\n${notes}\\n\\n`;
            content += `## Summary\\n\\n${summary}`;

            this.downloadFile(content, `${filename}.md`, 'text/markdown');
        } else if (format === 'txt') {
            content = `${title}\\n${'='.repeat(title.length)}\\n\\n`;
            if (subject) content += `Subject: ${subject}\\n`;
            if (topic) content += `Topic: ${topic}\\n`;
            content += `Date: ${date}\\n\\n`;
            content += `CUES & QUESTIONS\\n${'-'.repeat(20)}\\n${cues}\\n\\n`;
            content += `NOTES\\n${'-'.repeat(20)}\\n${notes}\\n\\n`;
            content += `SUMMARY\\n${'-'.repeat(20)}\\n${summary}`;

            this.downloadFile(content, `${filename}.txt`, 'text/plain');
        } else if (format === 'pdf') {
            // For PDF, we'll create a simple HTML representation and print
            const printWindow = window.open('', '', 'height=600,width=800');
            printWindow.document.write(`
                <html>
                <head>
                    <title>${title}</title>
                    <style>
                        body { font-family: Arial, sans-serif; padding: 40px; line-height: 1.6; }
                        h1 { color: #8b5cf6; border-bottom: 3px solid #8b5cf6; padding-bottom: 10px; }
                        h2 { color: #3b82f6; margin-top: 30px; border-left: 4px solid #3b82f6; padding-left: 10px; }
                        .meta { color: #666; font-size: 0.9em; margin-bottom: 20px; }
                        .content { margin: 20px 0; white-space: pre-wrap; }
                    </style>
                </head>
                <body>
                    <h1>${title}</h1>
                    <div class="meta">
                        ${subject ? `<div><strong>Subject:</strong> ${subject}</div>` : ''}
                        ${topic ? `<div><strong>Topic:</strong> ${topic}</div>` : ''}
                        <div><strong>Date:</strong> ${date}</div>
                    </div>
                    <h2>Cues & Questions</h2>
                    <div class="content">${cues}</div>
                    <h2>Notes</h2>
                    <div class="content">${notes}</div>
                    <h2>Summary</h2>
                    <div class="content">${summary}</div>
                </body>
                </html>
            `);
            printWindow.document.close();
            setTimeout(() => {
                printWindow.print();
            }, 250);
        }

        this.closeExportModal();
        this.showNotification(`📥 Note exported as ${format.toUpperCase()}!`, 'success');
    }

    downloadFile(content, filename, mimeType) {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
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
let notesSystem;
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        notesSystem = new SmartNotesSystem();
        window.notesSystem = notesSystem;
    });
} else {
    notesSystem = new SmartNotesSystem();
    window.notesSystem = notesSystem;
}
