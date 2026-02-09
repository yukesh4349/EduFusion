const gemini = require('../services/gemini');
const fileProcessor = require('../utils/fileProcessor');

exports.generateQuestionBank = async (req, res) => {
    try {
        let topic = req.body.topic;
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

        if (!topic) {
            return res.status(400).json({ error: 'Topic or file is required' });
        }

        const prompt = `Generate a comprehensive question bank for the following topic/content:

${topic}

Create a JSON response with the following structure:
{
    "mcqs": [
        {
            "question": "question text",
            "options": ["option1", "option2", "option3", "option4"],
            "answer": "correct answer",
            "explanation": "brief explanation"
        }
    ],
    "shortAnswer": ["question1", "question2", "question3"],
    "longAnswer": ["question1", "question2"],
    "summaryPoints": ["key point 1", "key point 2", "key point 3"],
    "difficulty": {
        "easy": 40,
        "medium": 40,
        "hard": 20
    }
}

Generate at least 10 MCQs, 8 short answer questions, and 5 long answer questions. Make them exam-ready and comprehensive.`;

        const questionBank = await gemini.generateJSON(prompt);
        res.json(questionBank);

    } catch (err) {
        console.error('Question Bank Generation Error:', err);
        res.status(500).json({ error: 'Failed to generate question bank' });
    }
};
