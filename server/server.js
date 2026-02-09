require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(express.static(path.join(__dirname, '../public')));

// Database Connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.error('❌ MongoDB Connection Error:', err));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/quiz', require('./routes/quiz'));
app.use('/api/mindmap', require('./routes/mindmap'));
app.use('/api/studyplan', require('./routes/studyPlan'));
app.use('/api/flashcards', require('./routes/flashcards'));
app.use('/api/deepdive', require('./routes/deepDive'));
app.use('/api/chatbot', require('./routes/chatbot'));
app.use('/api/progress', require('./routes/progress'));
app.use('/api/doubt', require('./routes/doubt'));
app.use('/api/questionbank', require('./routes/questionbank'));
app.use('/api/hints', require('./routes/hints'));
app.use('/api/research', require('./routes/research'));
app.use('/api/download', require('./routes/download'));
app.use('/api/tasks', require('./routes/tasks'));
app.use('/api/insights', require('./routes/insights'));



// Serve Frontend
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on:`);
  console.log(`   Local:   http://localhost:${PORT}`);
  console.log(`   Network: http://<YOUR_IP>:${PORT}`);
  console.log(`\n💡 To access from other devices on your network:`);
  console.log(`   1. Find your IP with 'ipconfig' (Windows) or 'ifconfig' (Mac/Linux)`);
  console.log(`   2. Use http://<YOUR_IP>:${PORT} on other devices`);
});
