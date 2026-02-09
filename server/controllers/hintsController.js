const gemini = require('../services/gemini');
const fileProcessor = require('../utils/fileProcessor');

exports.generateHints = async (req, res) => {
    try {
        let topic = req.body.topic || '';
        let question = req.body.question || '';
        const file = req.file;

        // If file is uploaded, extract text from it
        if (file) {
            try {
                const fileContent = await fileProcessor.processFile(
                    file.buffer,
                    file.mimetype,
                    file.originalname
                );

                // Combine topic with file content
                topic = topic ? `${topic}\n\nContent:\n${fileContent}` : fileContent;
            } catch (fileError) {
                console.error('File processing failed:', fileError);
                return res.status(400).json({
                    error: fileError.message || 'Failed to process uploaded file'
                });
            }
        }

        if (!topic && !question) {
            return res.status(400).json({ error: 'Topic or question is required' });
        }

        const prompt = `Generate helpful, progressive revision hints for the following:

${topic ? `Topic: ${topic}` : ''}
${question ? `Question: ${question}` : ''}

Create a JSON response with the following structure. Ensure hints are PROGRESSIVE - each level should build upon the previous one:

{
    "quickConceptHints": [
        "Core concept reminder 1",
        "Core concept reminder 2",
        "Core concept reminder 3",
        "Core concept reminder 4",
        "Core concept reminder 5"
    ],
    "memoryCues": [
        {"title": "Mnemonic device/trick name", "description": "How to use it and what it helps remember"},
        {"title": "Visual/Pattern trick", "description": "Clear explanation"},
        {"title": "Association technique", "description": "How to apply it"}
    ],
    "revisionBullets": [
        "Key point for quick revision 1",
        "Key point for quick revision 2", 
        "Key point for quick revision 3",
        "Key point for quick revision 4"
    ],
    "layeredHints": {
        "easy": [
            "Hint 1: Basic nudge towards the concept (give general direction)",
            "Hint 2: Mention key term or formula name",
            "Hint 3: Suggest where to start"
        ],
        "medium": [
            "Hint 1: Reference the specific concept/formula (builds on easy hints)",
            "Hint 2: Show how to set up the problem",
            "Hint 3: Point out critical relationships"
        ],
        "hard": [
            "Hint 1: Provide detailed approach (builds on medium hints)",
            "Hint 2: Show most of the solution with key step still for student"
        ]
    }
}

CRITICAL: Layered hints must be TRULY PROGRESSIVE:
- Easy: Gentle nudges, general direction, no direct answers
- Medium: More specific, references formulas/concepts, setup guidance
- Hard: Near-complete guidance, student only needs final reasoning

Make hints CONCISE, PRACTICAL, and focused on LEARNING not just answers.`;

        const hints = await gemini.generateJSON(prompt);
        res.json(hints);

    } catch (err) {
        console.error('Hints Generation Error:', err);
        res.status(500).json({ error: 'Failed to generate hints' });
    }
};
