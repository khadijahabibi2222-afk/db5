const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.log('❌ MongoDB Error:', err));

// Simple User Model (for login)
const userSchema = new mongoose.Schema({
  username: String,
  password: String
});
const User = mongoose.model('User', userSchema);

// Default Admin
async function createDefaultAdmin() {
  const existing = await User.findOne({ username: 'admin' });
  if (!existing) {
    await User.create({ username: 'admin', password: '1234' });
    console.log('Default admin created: admin / 1234');
  }
}
createDefaultAdmin();

// Models
const orphanSchema = new mongoose.Schema({
  name: String,
  fatherName: String,
  age: Number,
  grade: Number,
  courseClass: String,
  guardianPhone: String,
  address: String,
  photo: String,
  status: { type: String, default: 'active' }
});
const Orphan = mongoose.model('Orphan', orphanSchema);

const scoreSchema = new mongoose.Schema({
  orphanId: String,
  subject: String,
  score: Number,
  season: String,
  date: String
});
const Score = mongoose.model('Score', scoreSchema);

const financeSchema = new mongoose.Schema({
  type: String, // income or expense
  date: String,
  amount: Number,
  accountId: String,
  cashAccountId: String,
  desc: String,
  ref: String,
  party: String
});
const Finance = mongoose.model('Finance', financeSchema);

const bookSchema = new mongoose.Schema({
  title: String,
  qty: Number,
  buyPrice: Number,
  sellPrice: Number,
  supplier: String
});
const Book = mongoose.model('Book', bookSchema);

// Routes
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username, password });
  if (user) {
    res.json({ success: true, message: 'Login successful' });
  } else {
    res.status(401).json({ success: false, message: 'Wrong credentials' });
  }
});

// Orphans
app.get('/api/orphans', async (req, res) => {
  const orphans = await Orphan.find();
  res.json(orphans);
});

app.post('/api/orphans', async (req, res) => {
  const orphan = new Orphan(req.body);
  await orphan.save();
  res.json(orphan);
});

app.put('/api/orphans/:id', async (req, res) => {
  const orphan = await Orphan.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(orphan);
});

// Scores, Finance, Books (similar pattern)
app.get('/api/scores', async (req, res) => res.json(await Score.find()));
app.post('/api/scores', async (req, res) => {
  const score = new Score(req.body);
  await score.save();
  res.json(score);
});

app.get('/api/finance', async (req, res) => res.json(await Finance.find()));
app.post('/api/finance', async (req, res) => {
  const tx = new Finance(req.body);
  await tx.save();
  res.json(tx);
});

app.get('/api/books', async (req, res) => res.json(await Book.find()));
app.post('/api/books', async (req, res) => {
  const book = new Book(req.body);
  await book.save();
  res.json(book);
});

// Serve Frontend
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));