const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');

/**
 * Process uploaded file and extract text content
 * @param {Buffer} buffer - File buffer from multer
 * @param {string} mimetype - MIME type of the file
 * @param {string} originalname - Original filename
 * @returns {Promise<string>} - Extracted text content
 */
async function processFile(buffer, mimetype, originalname) {
    try {
        // Determine file type
        const extension = originalname.split('.').pop().toLowerCase();

        // Route to appropriate parser based on file type
        if (mimetype === 'application/pdf' || extension === 'pdf') {
            return await extractTextFromPDF(buffer);
        } else if (
            mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
            extension === 'docx'
        ) {
            return await extractTextFromDOCX(buffer);
        } else if (mimetype === 'text/plain' || extension === 'txt') {
            return extractTextFromTXT(buffer);
        } else {
            throw new Error(`Unsupported file type: ${extension}. Please upload PDF, DOCX, or TXT files.`);
        }
    } catch (error) {
        console.error('File processing error:', error);
        throw error;
    }
}

/**
 * Extract text from PDF file
 * @param {Buffer} buffer - PDF file buffer
 * @returns {Promise<string>} - Extracted text
 */
async function extractTextFromPDF(buffer) {
    try {
        const data = await pdfParse(buffer);

        if (!data.text || data.text.trim().length === 0) {
            throw new Error('PDF appears to be empty or contains no extractable text.');
        }

        return data.text.trim();
    } catch (error) {
        console.error('PDF parsing error:', error);
        throw new Error('Failed to extract text from PDF. The file may be corrupted or password-protected.');
    }
}

/**
 * Extract text from DOCX file
 * @param {Buffer} buffer - DOCX file buffer
 * @returns {Promise<string>} - Extracted text
 */
async function extractTextFromDOCX(buffer) {
    try {
        const result = await mammoth.extractRawText({ buffer });

        if (!result.value || result.value.trim().length === 0) {
            throw new Error('DOCX appears to be empty or contains no extractable text.');
        }

        return result.value.trim();
    } catch (error) {
        console.error('DOCX parsing error:', error);
        throw new Error('Failed to extract text from DOCX. The file may be corrupted.');
    }
}

/**
 * Extract text from TXT file
 * @param {Buffer} buffer - TXT file buffer
 * @returns {string} - Extracted text
 */
function extractTextFromTXT(buffer) {
    try {
        const text = buffer.toString('utf-8');

        if (!text || text.trim().length === 0) {
            throw new Error('Text file is empty.');
        }

        return text.trim();
    } catch (error) {
        console.error('TXT parsing error:', error);
        throw new Error('Failed to read text file. The file may be corrupted or use an unsupported encoding.');
    }
}

module.exports = {
    processFile,
    extractTextFromPDF,
    extractTextFromDOCX,
    extractTextFromTXT
};
