// Test script to check if Gemini API is working
require('dotenv').config();
const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

async function test() {
    console.log("Testing Gemini API...");
    console.log("API Key:", process.env.GEMINI_API_KEY ? "Set" : "NOT SET");

    try {
        const prompt = "Say hello!";
        console.log("Sending prompt:", prompt);

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        console.log("SUCCESS! Response:", text);
    } catch (error) {
        console.error("ERROR:", error.message);
        console.error("Full error:", error);
    }
}

test();
