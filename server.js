const express = require('express');
const fs = require('fs');
const path = require('path');
const DATA_PATH = path.join(__dirname, 'database.json');

function readDatabase() {
  const raw = fs.readFileSync(DATA_PATH, 'utf8');
  return JSON.parse(raw);
}

function writeDatabase(data) {
  fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2));
}

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// API Routes
app.get('/api/event', (req, res) => {
  const data = readDatabase();
  res.json(data.event);
});

app.get('/api/schedule', (req, res) => {
  const data = readDatabase();
  res.json(data.schedule);
});

app.get('/api/speakers', (req, res) => {
  const data = readDatabase();
  res.json(data.speakers);
});

app.post('/api/register', (req, res) => {
  const { name, email, domain } = req.body;
  if (!name || !email || !domain) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  const data = readDatabase();
  data.registrations.push({ name, email, domain, id: Date.now() });
  writeDatabase(data);
  res.json({ message: 'Registration successful!' });
});

// Serve HTML files
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.get('/schedule.html', (req, res) => res.sendFile(path.join(__dirname, 'schedule.html')));
app.get('/speakers.html', (req, res) => res.sendFile(path.join(__dirname, 'speakers.html')));
app.get('/register.html', (req, res) => res.sendFile(path.join(__dirname, 'register.html')));
app.get('/about.html', (req, res) => res.sendFile(path.join(__dirname, 'about.html')));

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
