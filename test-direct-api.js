// Direct HTTP test to Gemini API
require('dotenv').config();

async function testDirectAPI() {
    const API_KEY = process.env.GEMINI_API_KEY;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`;

    const body = {
        contents: [{
            parts: [{
                text: "Say hello!"
            }]
        }]
    };

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(body)
        });

        console.log('Status:', response.status);
        console.log('Status Text:', response.statusText);

        const data = await response.json();
        console.log('Response:', JSON.stringify(data, null, 2));

        if (data.candidates && data.candidates[0]?.content?.parts[0]?.text) {
            console.log('\n✅ SUCCESS! Gemini responded:', data.candidates[0].content.parts[0].text);
        }
    } catch (error) {
        console.error('Error:', error.message);
    }
}

testDirectAPI();
