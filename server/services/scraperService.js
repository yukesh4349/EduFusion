const axios = require('axios');

exports.fetchBookMetadata = async (query, level) => {
    try {
        // Use OpenLibrary Search API
        // Query construction: Topic + Level (e.g., "Physics Class 10" or "Thermodynamics Engineering")
        const searchQ = `${query} ${level || ''}`;
        const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(searchQ)}&limit=5`;

        console.log(`Scraping Book Metadata for: ${searchQ}`);
        const response = await axios.get(url);

        if (!response.data || !response.data.docs) {
            return [];
        }

        const books = response.data.docs.map(doc => ({
            title: doc.title,
            author: doc.author_name ? doc.author_name.join(', ') : 'Unknown',
            year: doc.first_publish_year,
            isbn: doc.isbn ? doc.isbn[0] : null,
            chapters: [] // OpenLibrary Search doesn't give TOC directly, we will simulate or fetch deeper if needed.
            // For this implementation, we will use the Title/Author as a "Source Constraint" for the LLM.
        }));

        return books;
    } catch (error) {
        console.error("Scraper Error:", error.message);
        return [];
    }
};
