// Test with v1 API instead of v1beta
require('dotenv').config();

async function testV1API() {
    const API_KEY = process.env.GEMINI_API_KEY;

    // Try v1 instead of v1beta
    const url = `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${API_KEY}`;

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

        if (response.ok && data.candidates && data.candidates[0]?.content?.parts[0]?.text) {
            console.log('\n✅ SUCCESS! Gemini responded:', data.candidates[0].content.parts[0].text);
            console.log('\n🎉 The v1 API works! This is the fix!');
        } else {
            console.log('Response:', JSON.stringify(data, null, 2));
        }
    } catch (error) {
        console.error('Error:', error.message);
    }
}

testV1API();
