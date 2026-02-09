let currentCards = [];
let currentIndex = 0;

document.getElementById('generate-btn').addEventListener('click', async () => {
    const topic = document.getElementById('topic').value;
    if (!topic) return alert('Please enter a topic');

    document.getElementById('loading').style.display = 'block';
    document.getElementById('cards-area').style.display = 'none';

    try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/flashcards/generate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-auth-token': token
            },
            body: JSON.stringify({ topic, count: 5 })
        });
        const data = await res.json();

        currentCards = data.flashcards;
        currentIndex = 0;
        showCard(currentIndex);

        document.getElementById('loading').style.display = 'none';
        document.getElementById('cards-area').style.display = 'block';
    } catch (err) {
        console.error(err);
        alert('Failed to generate flashcards');
        document.getElementById('loading').style.display = 'none';
    }
});

function showCard(index) {
    if (currentCards.length === 0) return;

    const card = currentCards[index];
    document.getElementById('card-front').innerText = card.front;
    document.getElementById('card-back').innerText = card.back;
    document.getElementById('card-count').innerText = `${index + 1} / ${currentCards.length}`;

    // Reset flip
    document.getElementById('card-display').classList.remove('flipped');
}

document.getElementById('card-display').addEventListener('click', () => {
    document.getElementById('card-display').classList.toggle('flipped');
});

document.getElementById('next-btn').addEventListener('click', () => {
    if (currentIndex < currentCards.length - 1) {
        currentIndex++;
        showCard(currentIndex);
    }
});

document.getElementById('prev-btn').addEventListener('click', () => {
    if (currentIndex > 0) {
        currentIndex--;
        showCard(currentIndex);
    }
});
