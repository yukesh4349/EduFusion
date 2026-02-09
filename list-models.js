// List available models
require('dotenv').config();

async function listModels() {
    const API_KEY = process.env.GEMINI_API_KEY;
    const url = `https://generativelanguage.googleapis.com/v1/models?key=${API_KEY}`;

    try {
        const response = await fetch(url);
        console.log('Status:', response.status);

        const data = await response.json();

        if (data.models) {
            console.log('\n✅ Available models:');
            data.models.forEach(model => {
                console.log(`  - ${model.name}`);
                console.log(`    Display Name: ${model.displayName}`);
                console.log(`    Supported Methods: ${model.supportedGenerationMethods?.join(', ')}`);
                console.log('');
            });
        } else {
            console.log('Response:', JSON.stringify(data, null, 2));
        }
    } catch (error) {
        console.error('Error:', error.message);
    }
}

listModels();
