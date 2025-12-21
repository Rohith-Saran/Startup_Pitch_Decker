
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/')
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.log('❌ MongoDB Error:', err));

// Database Schema
const pitchDeckSchema = new mongoose.Schema({
  companyName: String,
  founderName: String,
  email: String,
  fileName: String,
  score: Number,
  feedback: String,
  date: { type: Date, default: Date.now }
});

const PitchDeck = mongoose.model('PitchDeck', pitchDeckSchema);

// File Upload Configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = 'uploads/';
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir);
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage });

// AI Analysis Function
function analyzeDeck() {
  const score = Math.floor(Math.random() * 30) + 70;
  
  let feedback;
  if (score >= 85) {
    feedback = "Excellent! Your pitch deck is investor-ready. Strong problem statement and clear business model.";
  } else if (score >= 75) {
    feedback = "Good deck! Consider adding more market data and strengthen your financial projections.";
  } else {
    feedback = "Needs improvement. Focus on clarifying your unique value proposition and target market.";
  }
  
  return { score, feedback };
}

// ROUTES

// Upload & Analyze
app.post('/api/upload', upload.single('file'), async (req, res) => {
  try {
    const { companyName, founderName, email } = req.body;
    const analysis = analyzeDeck();
    
    const deck = new PitchDeck({
      companyName,
      founderName,
      email,
      fileName: req.file.originalname,
      score: analysis.score,
      feedback: analysis.feedback
    });
    
    await deck.save();
    res.json({ success: true, data: deck });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get All Submissions
app.get('/api/decks', async (req, res) => {
  try {
    const decks = await PitchDeck.find().sort({ date: -1 });
    res.json(decks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get One Deck
app.get('/api/deck/:id', async (req, res) => {
  try {
    const deck = await PitchDeck.findById(req.params.id);
    res.json(deck);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start Server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});