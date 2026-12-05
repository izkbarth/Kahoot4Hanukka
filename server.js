const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '15mb' }));

// In-memory rooms & players store for real-time multiplayer on Railway
const rooms = new Map();

// Create a new room
app.post('/api/rooms', (req, res) => {
  const { pin, hostId, questionIds, timePerQuestion, customImages } = req.body;
  const room = {
    pin,
    hostId,
    status: 'LOBBY',
    currentQuestionIndex: 0,
    questionIds: questionIds || [],
    timePerQuestion: timePerQuestion ?? 20,
    customImages: customImages || {},
    questionStartedAt: Date.now(),
    players: {}
  };
  rooms.set(pin, room);
  res.json(room);
});

// Get room state + sorted players
app.get('/api/rooms/:pin', (req, res) => {
  const room = rooms.get(req.params.pin);
  if (!room) return res.status(404).json({ error: 'Room not found' });
  const playersList = Object.values(room.players).sort((a, b) => (b.score || 0) - (a.score || 0));
  res.json({ room, players: playersList });
});

// Update room state (start game, reveal, leaderboard, next question)
app.patch('/api/rooms/:pin', (req, res) => {
  const room = rooms.get(req.params.pin);
  if (!room) return res.status(404).json({ error: 'Room not found' });
  Object.assign(room, req.body);
  if (req.body.resetPlayers) {
    Object.values(room.players).forEach((p) => {
      p.score = 0;
      p.streak = 0;
      p.lastGain = 0;
      p.lastAnswerChoice = null;
      p.lastAnsweredIndex = -1;
    });
    delete room.resetPlayers;
  }
  res.json({ ok: true, room });
});

// Join room as player
app.post('/api/rooms/:pin/join', (req, res) => {
  const room = rooms.get(req.params.pin);
  if (!room) return res.status(404).json({ error: 'Room not found' });
  const { playerId, name, avatar, isMock } = req.body;
  room.players[playerId] = {
    id: playerId,
    name,
    avatar: avatar || '🦁',
    score: 0,
    streak: 0,
    lastGain: 0,
    lastAnswerChoice: null,
    lastAnsweredIndex: -1,
    isMock: Boolean(isMock),
    joinedAt: Date.now()
  };
  res.json({ ok: true, player: room.players[playerId] });
});

// Submit player answer
app.post('/api/rooms/:pin/answer', (req, res) => {
  const room = rooms.get(req.params.pin);
  if (!room) return res.status(404).json({ error: 'Room not found' });
  const { playerId, score, streak, lastGain, lastAnswerChoice, lastAnsweredIndex } = req.body;
  if (room.players[playerId]) {
    Object.assign(room.players[playerId], {
      score,
      streak,
      lastGain,
      lastAnswerChoice,
      lastAnsweredIndex
    });
  }
  res.json({ ok: true });
});

// Optional Gemini Realistic Image Generator Proxy (set GEMINI_API_KEY in Railway Variables)
app.post('/api/generate-image', async (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(400).json({ error: 'No GEMINI_API_KEY configured' });
  try {
    const { prompt } = req.body;
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite-image:generateContent?key=${apiKey}`;
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseModalities: ['TEXT', 'IMAGE'] }
      })
    });
    const data = await response.json();
    const base64 = data?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData?.data;
    if (base64) {
      return res.json({ imageUrl: `data:image/png;base64,${base64}` });
    }
    res.status(500).json({ error: 'No image generated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Serve built Vite React frontend
app.use(express.static(path.join(__dirname, 'dist')));
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Family Traditions Quiz running on port ${PORT}`);
});
