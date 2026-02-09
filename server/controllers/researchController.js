const scraperService = require('../services/scraperService');
const gemini = require('../services/gemini');
const documentService = require('../services/documentService');
const User = require('../models/User');

exports.deepSearch = async (req, res) => {
    const { topic } = req.body;
    try {
        const user = await User.findById(req.user.id);
        const userContext = user.educationProfile ? user.educationProfile : { type: 'General', details: { standard: 'General' } };
        const level = userContext.details.standard || userContext.details.year || 'General';

        // 1. "Scrape" Book Metadata (Resilient)
        let books = [];
        try {
            books = await scraperService.fetchBookMetadata(topic, level);
        } catch (scrapeErr) {
            console.warn("Scraper failed, proceeding with AI-only knowledge:", scrapeErr.message);
            // Fallback: Proceed without external book data, let AI generate standard references
        }

        // 2. Generate Syllabus using Gemini + Book Context
        const prompt = `
        Create a detailed, structured academic syllabus for the topic: "${topic}".
        Target Audience: ${level} (${userContext.type}).
        
        ${books.length > 0 ? `Reference these real books found:\n${books.map(b => `- ${b.title} by ${b.author}`).join('\n')}` : 'Recommend 3-5 standard, high-quality textbooks or reference books for this topic and level.'}
        
        Format strictly as JSON matching this structure:
        {
            "topic": "${topic}",
            "level": "${level}",
            "syllabus": [
                { "title": "Unit 1: Name", "description": "Brief overview", "chapters": ["Chapter 1", "Chapter 2"] },
                ...
            ],
            "sources": [
                { "title": "Book Title", "author": "Author Name", "year": "Year" } 
            ]
        }
        Return ONLY JSON. Popluate "sources" array in the JSON response specifically.
        `;

        const syllabusData = await gemini.generateJSON(prompt);

        // If scraper found books, prioritize them, otherwise use AI suggestions
        if (books.length > 0) {
            syllabusData.sources = books;
        }

        res.json(syllabusData);

    } catch (err) {
        console.error("Deep Search Error:", err);
        res.status(500).json({ msg: 'Research failed', error: err.message });
    }
};

exports.downloadSyllabus = async (req, res) => {
    const { format, data } = req.body; // Expecting complete JSON data from frontend to avoid re-generating

    try {
        if (format === 'pdf') {
            const doc = documentService.generateSyllabusPDF(data);
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', `attachment; filename=${data.topic}_syllabus.pdf`);
            doc.pipe(res);
        } else if (format === 'docx') {
            const buffer = await documentService.generateSyllabusDOCX(data);
            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
            res.setHeader('Content-Disposition', `attachment; filename=${data.topic}_syllabus.docx`);
            res.send(buffer);
        } else {
            res.status(400).json({ msg: 'Invalid format' });
        }
    } catch (err) {
        console.error("Download Error:", err);
        res.status(500).send('Download failed');
    }
};
