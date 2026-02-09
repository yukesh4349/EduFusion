# EduFusion - AI Powered Learning Platform

EduFusion is a futuristic, gamified learning application powered by Gemini AI. It features quizzes, mind maps, study plans, flashcards, and a floating AI tutor.

## Features
- **AI Quizzes**: Generate quizzes on any topic.
- **Mind Maps**: Visualize concepts with Cytoscape.js.
- **Study Plans**: Create personalized schedules.
- **Flashcards**: AI-generated flashcards for revision.
- **Deep Dive**: Structured learning modules.
- **Doubt Solver**: Ask questions and get detailed answers.
- **Gamification**: XP, Levels, Streaks, and Achievements.
- **Floating Chatbot**: Always-accessible AI tutor.

## Tech Stack
- **Frontend**: HTML, CSS, JavaScript (No frameworks)
- **Backend**: Node.js, Express
- **Database**: MongoDB (Mongoose)
- **AI**: Google Gemini API (Free Tier)

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment**
   - Open `.env` file.
   - Add your MongoDB URI and Gemini API Key.
   ```env
   MONGODB_URI=mongodb://localhost:27017/edufusion
   GEMINI_API_KEY=your_api_key_here
   JWT_SECRET=your_secret
   PORT=3000
   ```

3. **Run the Server**
   ```bash
   npm start
   ```
   Or for development:
   ```bash
   npm run dev
   ```

4. **Access the App**
   Open `http://localhost:3000` in your browser.

## Folder Structure
- `public/`: Frontend files
- `server/`: Backend logic
- `server/models/`: Database schemas
- `server/routes/`: API endpoints
- `server/services/`: External services (Gemini)

## License
MIT
