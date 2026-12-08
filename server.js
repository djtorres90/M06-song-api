const express = require('express');
const cors = require('cors');
const { isObjectIdOrHexString } = require('mongoose');
const connectDatabase = require('./db');
const Song = require('./models/songs');

const app = express();
const router = express.Router();
const port = process.env.PORT || 3001;

const origins = (process.env.FRONTEND_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',').map(origin => origin.trim());
app.use(cors({ origin: origins }));
app.use(express.json({ limit: '16kb' }));
app.get('/', (_req, res) => res.json({ service: 'Songs API', songs: '/api/songs' }));

router.param('id', (_req, res, next, id) => {
  if (!isObjectIdOrHexString(id)) {
    return res.status(400).json({ error: 'Invalid song ID.' });
  }
  next();
});

router.get('/songs', async (_req, res) => {
  const songs = await Song.find();
  res.json(songs);
});

router.post('/songs', async (req, res) => {
  const { title, artist, popularity, releaseDate, genre } = req.body ?? {};
  const song = await Song.create({ title, artist, popularity, releaseDate, genre });
  res.status(201).json(song);
});

router.get('/songs/:id', async (req, res) => {
  const song = await Song.findById(req.params.id);
  if (!song) return res.status(404).json({ error: 'Song not found.' });
  res.json(song);
});

router.patch('/songs/:id', async (req, res) => {
  const song = await Song.findById(req.params.id);
  if (!song) return res.status(404).json({ error: 'Song not found.' });

  for (const field of ['title', 'artist', 'popularity', 'releaseDate', 'genre']) {
    if (Object.hasOwn(req.body ?? {}, field)) song[field] = req.body[field];
  }
  await song.save();
  res.json(song);
});

router.delete('/songs/:id', async (req, res) => {
  const song = await Song.findByIdAndDelete(req.params.id);
  if (!song) return res.status(404).json({ error: 'Song not found.' });
  res.sendStatus(204);
});

app.use('/api', router);

app.use((error, _req, res, _next) => {
  if (error.name === 'ValidationError') {
    return res.status(400).json({ error: error.message });
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON.' });
  }

  console.error('Songs request failed:', error.name);
  res.status(500).json({ error: 'Could not complete the songs request.' });
});

async function start() {
  try {
    await connectDatabase();
    app.listen(port, '0.0.0.0', () => {
      console.log(`Songs API listening on port ${port}`);
    });
  } catch (error) {
    const reason = process.env.MONGODB_URI ? error.name : 'MONGODB_URI is missing';
    console.error(`Could not connect to MongoDB: ${reason}.`);
    process.exitCode = 1;
  }
}

if (require.main === module) start();

module.exports = app;

