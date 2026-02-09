const gemini = require('../services/gemini');
const fs = require('fs').promises;

exports.solveDoubt = async (req, res) => {
  try {
    let questionText = req.body.text?.trim() || '';
    const imageFile = req.file; // From multer middleware

    // If image is uploaded, use Gemini Vision API
    if (imageFile) {
      try {
        // Read the image file
        const imageData = await fs.readFile(imageFile.path);
        const base64Image = imageData.toString('base64');

        // Use Gemini Vision API to extract question from image
        const visionPrompt = `You are analyzing an image that contains a question or problem. Extract the question text and solve it comprehensively.

**CRITICAL INSTRUCTIONS:**

For MATHEMATICS problems:
1. Break down EVERY step with intermediate calculations shown
2. Explain WHY each step is necessary
3. State ALL formulas before using them
4. Show work for EVERY calculation (e.g., "2x + 5 = 15" → "2x = 15 - 5" → "2x = 10" → "x = 10/2" → "x = 5")
5. Use proper mathematical notation
6. If it's a proof, show the logical progression clearly
7. Highlight key concepts and theorems used

For NON-MATHEMATICS problems:
1. Provide clear, structured explanation
2. Break into logical steps when appropriate
3. Explain reasoning and context

**REQUIRED JSON STRUCTURE:**
{
  "extractedQuestion": "The question extracted from the image",
  "answer": "Clear, concise final answer (1-2 sentences max)",
  "steps": [
    "Step 1: [Detailed explanation with calculations/reasoning]",
    "Step 2: [Show all intermediate work]",
    "Step 3: [Continue until solution is complete]"
  ],
  "summary": "Brief overview of the solution approach (2-3 sentences)",
  "keyPoints": [
    "Important concept/formula 1",
    "Important concept/formula 2",
    "Important concept/formula 3"
  ],
  "confidenceScore": 0.95
}

Make your explanation EDUCATIONAL and COMPLETE. Show ALL work.`;

        // Call Vision API with image
        const solution = await gemini.generateJSONWithImage(visionPrompt, {
          mimeType: imageFile.mimetype,
          data: base64Image
        });

        // Clean up uploaded file
        await fs.unlink(imageFile.path).catch(err => console.error('Error deleting temp file:', err));

        // If we extracted a question, include it
        if (solution.extractedQuestion) {
          questionText = solution.extractedQuestion;
        }

        res.json({
          ...solution,
          extractedQuestion: questionText
        });

      } catch (visionError) {
        console.error('Vision API Error:', visionError);

        // Clean up uploaded file even on error
        if (imageFile) {
          await fs.unlink(imageFile.path).catch(err => console.error('Error deleting temp file:', err));
        }

        // If text was also provided, fall back to text-only processing
        if (questionText) {
          console.log('Falling back to text-only processing...');
        } else {
          return res.status(400).json({
            error: 'Could not extract text from image. Please try a clearer image or type your question.'
          });
        }
      }
    }

    // If no image or fallback to text processing
    if (questionText) {
      const prompt = `You are an expert tutor specializing in clear, detailed explanations. Analyze this question and provide a comprehensive solution:

"${questionText}"

**CRITICAL INSTRUCTIONS:**

For MATHEMATICS problems:
1. Break down EVERY step with intermediate calculations shown
2. Explain WHY each step is necessary
3. State ALL formulas before using them
4. Show work for EVERY calculation (e.g., "2x + 5 = 15" → "2x = 15 - 5" → "2x = 10" → "x = 10/2" → "x = 5")
5. Use proper mathematical notation
6. If it's a proof, show the logical progression clearly
7. Highlight key concepts and theorems used

For NON-MATHEMATICS problems:
1. Provide clear, structured explanation
2. Break into logical steps when appropriate
3. Explain reasoning and context

**REQUIRED JSON STRUCTURE:**
{
  "answer": "Clear, concise final answer (1-2 sentences max)",
  "steps": [
    "Step 1: [Detailed explanation with calculations/reasoning]",
    "Step 2: [Show all intermediate work]",
    "Step 3: [Continue until solution is complete]"
  ],
  "summary": "Brief overview of the solution approach (2-3 sentences)",
  "keyPoints": [
    "Important concept/formula 1",
    "Important concept/formula 2",
    "Important concept/formula 3"
  ],
  "confidenceScore": 0.95
}

**EXAMPLES:**

Q: "Solve 2x + 5 = 15"
Steps:
1. "Start with equation: 2x + 5 = 15"
2. "Subtract 5 from both sides: 2x + 5 - 5 = 15 - 5 → 2x = 10"
3. "Divide both sides by 2: x = 10/2 = 5"

Make your explanation EDUCATIONAL and COMPLETE. Show ALL work.`;

      const solution = await gemini.generateJSON(prompt);
      res.json(solution);
    } else {
      res.status(400).json({ error: 'Please provide a question or upload an image.' });
    }

  } catch (err) {
    console.error('Doubt solver error:', err);
    res.status(500).json({ error: 'Server Error. Please try again.' });
  }
};
