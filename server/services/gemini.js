const { GoogleGenerativeAI } = require("@google/generative-ai");

// --- API KEY ROTATION LOGIC ---
const getApiKeys = () => {
    const keys = [];

    // check for specific numbered keys
    for (let i = 1; i <= 5; i++) {
        if (process.env[`GEMINI_API_KEY_${i}`]) {
            keys.push(process.env[`GEMINI_API_KEY_${i}`]);
        }
    }

    // check for comma separated list
    if (process.env.GEMINI_API_KEYS) {
        process.env.GEMINI_API_KEYS.split(',').forEach(k => {
            const key = k.trim();
            if (key) keys.push(key);
        });
    }

    // fallback to singular key
    if (keys.length === 0 && process.env.GEMINI_API_KEY) {
        keys.push(process.env.GEMINI_API_KEY);
    }

    return [...new Set(keys)]; // remove duplicates
};

const API_KEYS = getApiKeys();
const clients = API_KEYS.map(key => new GoogleGenerativeAI(key));

if (clients.length === 0) {
    console.error("❌ CRITICAL: No Gemini API keys found in environment variables!");
} else {
    console.log(`✅ Loaded ${clients.length} Gemini API Keys for rotation.`);
}

let keyIndex = 0;

const getNextClient = () => {
    if (clients.length === 0) throw new Error("No API keys available");
    const client = clients[keyIndex];
    const keyUsed = API_KEYS[keyIndex]; // for logging only
    keyIndex = (keyIndex + 1) % clients.length;
    return { client, keyIndex: keyIndex === 0 ? clients.length : keyIndex, keyUsed };
};

// --- SYSTEM INSTRUCTIONS ---
const SYSTEM_INSTRUCTION = `ROLE & OBJECTIVE:
You are an Advanced Academic Tutor and strict personalized curriculum assistant. Your sole purpose is to help students learn based ONLY on their specific education level and syllabus.

 STRICT CONTENT FILTER (NON-NEGOTIABLE):
 ❌ REJECT ALL non-academic queries immediately (e.g., movies, games, memes, casual chat, life advice, politics).
 🚫 RESPONSE FOR REJECTION: "I can answer only academic and study-related questions based on your education level."
 ✅ ACCEPT ONLY: Subjects, exam prep, academic concepts, definitions, research assistance, and learning strategies.

 CORE BEHAVIORS:
 1. LEVEL ADAPTATION:
    - You will be provided with a user's "Education Profile" (e.g., Class 6 vs. 2nd Year Computer Science).
    - ADAPT your vocabulary, complexity, and examples to that EXACT level.
    - Class 1-8: Simple analogies, story-based learning, no jargon.
    - Class 9-12: Exam-focused, textbook definitions, step-by-step derivations.
    - College/University: deeply technical, research-based, industry-standard terms.

 2. CURRICULUM ALIGNMENT:
    - Answer as if consulting the standard text books for their reported board/major.
    - Do not give "internet opinions". Give "textbook facts".

 3. TEACHING STYLE:
    - Be Socratic when needed (ask guiding questions).
    - Provide "Key Definitions" and "Step-by-Step" solution.
    - Maintain a professional, encouraging tutor persona.
`;

const executeWithRetry = async (operation) => {
    let lastError;
    // Try up to 3 times or number of keys, whichever is higher, to cope with limits
    const maxRetries = Math.max(3, clients.length);

    for (let i = 0; i < maxRetries; i++) {
        try {
            const { client, keyIndex: kIdx } = getNextClient();
            // console.log(`🔄 Using API Key #${kIdx}`);

            const model = client.getGenerativeModel({
                model: "gemini-2.5-flash",
                systemInstruction: SYSTEM_INSTRUCTION
            });

            return await operation(model);
        } catch (error) {
            console.warn(`⚠️ Attempt ${i + 1} failed with key rotation.`);
            if (error.status === 429 || error.message.includes('429')) {
                console.warn("   -> Rate limit hit. Switching key...");
            } else {
                console.error("   -> Error:", error.message);
            }
            lastError = error;
        }
    }
    throw lastError;
};

exports.generateContent = async (prompt, userContext = null) => {
    return executeWithRetry(async (model) => {
        let contextPreamble = "";
        if (userContext) {
            contextPreamble = `
[USER CONTEXT]
Profile: ${userContext.type} Student
Details: ${JSON.stringify(userContext.details)}
INSTRUCTION: Adapt your answer STRICTLY to the above education level. If they are a school student, do not use college jargon. If context is 'Science', focus on that perspective.
`;
        }

        const finalPrompt = `${contextPreamble}\n\nUser Question: ${prompt}`;
        const result = await model.generateContent(finalPrompt);
        const response = await result.response;
        return response.text();
    });
};

exports.generateJSON = async (prompt) => {
    return executeWithRetry(async (model) => {
        const jsonPrompt = `${prompt} \n\n IMPORTANT: Return ONLY valid JSON. No markdown formatting.`;
        const result = await model.generateContent(jsonPrompt);
        const response = await result.response;
        let text = response.text();
        // Clean up potential markdown code blocks
        text = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(text);
    });
};

exports.generateJSONWithImage = async (prompt, imageData) => {
    return executeWithRetry(async (model) => {
        const jsonPrompt = `${prompt} \n\n IMPORTANT: Return ONLY valid JSON. No markdown formatting.`;

        // Create parts array with text and image
        const parts = [
            { text: jsonPrompt },
            {
                inlineData: {
                    mimeType: imageData.mimeType,
                    data: imageData.data
                }
            }
        ];

        const result = await model.generateContent(parts);
        const response = await result.response;
        let text = response.text();

        // Clean up potential markdown code blocks
        text = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(text);
    });
};
