const gemini = require('../services/gemini');

// Fallback responses when Gemini API is unavailable
const fallbackResponses = {
    greetings: ["Hello! How can I assist you with your learning today?", "Hi there! I'm here to help you learn. What would you like to know?", "Hey! Ready to explore some topics together?"],
    help: ["I can help you with various subjects, create study plans, explain concepts, and answer your questions. What would you like to learn about?"],
    default: ["I'm having trouble connecting to my AI service right now, but I'm still here to help! Could you rephrase your question or try asking something else?", "I'd love to help with that! Unfortunately, I'm experiencing some connectivity issues. Please try again in a moment, or ask me something different."]
};

function getFallbackResponse(message) {
    const lowerMsg = message.toLowerCase();
    if (lowerMsg.match(/\b(hi|hello|hey|greetings)\b/)) {
        return fallbackResponses.greetings[Math.floor(Math.random() * fallbackResponses.greetings.length)];
    } else if (lowerMsg.match(/\b(help|what can you do|who are you)\b/)) {
        return fallbackResponses.help[0];
    } else {
        return fallbackResponses.default[Math.floor(Math.random() * fallbackResponses.default.length)];
    }
}

const User = require('../models/User');
const jwt = require('jsonwebtoken');

exports.queryChatbot = async (req, res) => {
    const { message, history } = req.body;
    const token = req.header('x-auth-token');

    let userContext = null;

    try {
        if (token) {
            try {
                const decoded = jwt.verify(token, process.env.JWT_SECRET);
                const user = await User.findById(decoded.user.id);
                if (user && user.educationProfile && user.educationProfile.type) {
                    userContext = user.educationProfile;
                }
            } catch (err) {
                console.warn("Invalid token in chatbot query, proceeding as guest.");
            }
        }

        // Construct context from history
        let context = "You are Edu Bot, a helpful and encouraging AI tutor for EduFusion. Keep answers concise, friendly, and relevant to learning.\n";
        if (history && history.length > 0) {
            context += "History:\n" + history.map(h => `${h.role}: ${h.content}`).join("\n") + "\n";
        }
        context += `User: ${message}\nAI:`;

        const responseText = await gemini.generateContent(context, userContext);
        res.json({ response: responseText });
    } catch (err) {
        console.error('Chatbot Error:', err.message);
        // Use fallback response when Gemini fails
        const fallbackMessage = getFallbackResponse(message);
        res.json({ response: fallbackMessage });
    }
};
