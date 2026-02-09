// Download Utilities - Client-side helper functions for PDF and DOCX generation
// Uses jsPDF and html2canvas for PDF, backend API for DOCX

// Generate and download PDF from HTML content
async function downloadAsPDF(contentElementId, filename = 'document.pdf') {
    try {
        // Show loading indicator
        showDownloadProgress('Generating PDF...');

        const element = document.getElementById(contentElementId);
        if (!element) {
            throw new Error('Content element not found');
        }

        // Use html2canvas to render the element
        const canvas = await html2canvas(element, {
            scale: 2,
            useCORS: true,
            logging: false,
            backgroundColor: '#0B1426'
        });

        // Calculate PDF dimensions
        const imgWidth = 210; // A4 width in mm
        const pageHeight = 297; // A4 height in mm
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        let heightLeft = imgHeight;
        let position = 0;

        // Create PDF
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF('p', 'mm', 'a4');

        // Add first page
        const imgData = canvas.toDataURL('image/png');
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;

        // Add additional pages if needed
        while (heightLeft >= 0) {
            position = heightLeft - imgHeight;
            pdf.addPage();
            pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
            heightLeft -= pageHeight;
        }

        // Download
        pdf.save(filename);
        hideDownloadProgress();
        showDownloadSuccess('PDF downloaded successfully!');
        return true;
    } catch (error) {
        console.error('PDF generation error:', error);
        hideDownloadProgress();
        showDownloadError('Failed to generate PDF. ' + error.message);
        return false;
    }
}

// Generate and download DOCX via backend API
async function downloadAsDOCX(contentData, filename = 'document.docx') {
    try {
        showDownloadProgress('Generating Word document...');

        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/download/docx`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-auth-token': token
            },
            body: JSON.stringify({ content: contentData })
        });

        if (!response.ok) {
            throw new Error('Failed to generate document');
        }

        // Download the file
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);

        hideDownloadProgress();
        showDownloadSuccess('Word document downloaded successfully!');
        return true;
    } catch (error) {
        console.error('DOCX generation error:', error);
        hideDownloadProgress();
        showDownloadError('Failed to generate Word document. ' + error.message);
        return false;
    }
}

// Extract text content from HTML element for DOCX generation
function extractContentForDOCX(contentElementId) {
    const element = document.getElementById(contentElementId);
    if (!element) return null;

    const content = {
        title: '',
        sections: []
    };

    // Find title (h1 or h2)
    const titleElement = element.querySelector('h1, h2');
    if (titleElement) {
        content.title = titleElement.textContent.trim();
    }

    // Extract sections
    const sections = element.querySelectorAll('h3, h4, p, ul, ol');
    let currentSection = null;

    sections.forEach(el => {
        const tag = el.tagName.toLowerCase();

        if (tag === 'h3' || tag === 'h4') {
            if (currentSection) {
                content.sections.push(currentSection);
            }
            currentSection = {
                heading: el.textContent.trim(),
                level: tag === 'h3' ? 3 : 4,
                paragraphs: [],
                lists: []
            };
        } else if (tag === 'p') {
            if (currentSection) {
                currentSection.paragraphs.push(el.textContent.trim());
            } else {
                // Paragraph before any heading
                content.sections.push({
                    heading: '',
                    level: 0,
                    paragraphs: [el.textContent.trim()],
                    lists: []
                });
            }
        } else if (tag === 'ul' || tag === 'ol') {
            const items = Array.from(el.querySelectorAll('li')).map(li => li.textContent.trim());
            if (currentSection) {
                currentSection.lists.push({
                    type: tag,
                    items: items
                });
            }
        }
    });

    if (currentSection) {
        content.sections.push(currentSection);
    }

    return content;
}

// Copy content to clipboard as fallback
async function copyToClipboard(contentElementId) {
    try {
        const element = document.getElementById(contentElementId);
        if (!element) {
            throw new Error('Content element not found');
        }

        const text = element.innerText || element.textContent;
        await navigator.clipboard.writeText(text);
        showDownloadSuccess('Content copied to clipboard!');
        return true;
    } catch (error) {
        console.error('Clipboard error:', error);
        showDownloadError('Failed to copy to clipboard.');
        return false;
    }
}

// UI Helper functions
function showDownloadProgress(message) {
    let progressDiv = document.getElementById('download-progress');
    if (!progressDiv) {
        progressDiv = document.createElement('div');
        progressDiv.id = 'download-progress';
        progressDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            background: rgba(59, 130, 246, 0.2);
            border: 1px solid rgba(59, 130, 246, 0.4);
            border-radius: 8px;
            color: white;
            z-index: 10000;
            display: flex;
            align-items: center;
            gap: 10px;
        `;
        document.body.appendChild(progressDiv);
    }
    progressDiv.innerHTML = `
        <div class="spinner" style="width: 16px; height: 16px; border: 2px solid rgba(255,255,255,0.3); border-top-color: white; border-radius: 50%; animation: spin 1s linear infinite;"></div>
        <span>${message}</span>
    `;
    progressDiv.style.display = 'flex';
}

function hideDownloadProgress() {
    const progressDiv = document.getElementById('download-progress');
    if (progressDiv) {
        progressDiv.style.display = 'none';
    }
}

function showDownloadSuccess(message) {
    showNotification(message, 'success');
}

function showDownloadError(message) {
    showNotification(message, 'error');
}

function showNotification(message, type = 'info') {
    const notif = document.createElement('div');
    notif.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        background: ${type === 'success' ? 'rgba(16, 185, 129, 0.2)' : type === 'error' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(59, 130, 246, 0.2)'};
        border: 1px solid ${type === 'success' ? 'rgba(16, 185, 129, 0.4)' : type === 'error' ? 'rgba(239, 68, 68, 0.4)' : 'rgba(59, 130, 246, 0.4)'};
        border-radius: 8px;
        color: white;
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    notif.textContent = message;
    document.body.appendChild(notif);

    setTimeout(() => {
        notif.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notif.remove(), 300);
    }, 3000);
}

// Add spinner animation
const style = document.createElement('style');
style.textContent = `
    @keyframes spin {
        to { transform: rotate(360deg); }
    }
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);

// Export functions
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        downloadAsPDF,
        downloadAsDOCX,
        extractContentForDOCX,
        copyToClipboard
    };
}
