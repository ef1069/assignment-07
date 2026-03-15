const express = require('express');
const { db, Music } = require('./database/setup');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to parse JSON
app.use(express.json());

// Test database connection
async function testConnection() {
    try {
        await db.authenticate();
        console.log('Connection to database established successfully.');
    } catch (error) {
        console.error('Unable to connect to the database:', error);
    }
}

testConnection();

// Start the server
app.listen (PORT, () => {
    console.log(`Server running on port http://localhost:${PORT}`);
});

// GET /api/music_library.db - Retrieve all music tracks
app.get('/api/music_library.db', async (req, res) => {
    try {
        const tracks = await Music.findAll();
        res.json(tracks);
    } catch (error) {
        console.error('Error fetching tracks:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// GET /api/music_library.db/:id - Retrieve track by ID
app.get('/api/music_library.db/:id', async (req, res) => {
    try{
        const book = await Music.findByPk(req.params.id);
        
        if (!book) {
            return res.status(404).json({ error: 'Track not found' });
        }

        res.json(book);
    } catch (error) {
        console.error('Error fetching track:', error);
        res.status(500).json({ error: 'Failed to fetch track' });
}
});

// POST /api/music_library.db - Create new track
app.post('/api/music_library.db', async (req, res) => {
    try {
        const {trackID, songTitle, artistName, albumName, genre, duration, releaseYear} = req.body;

        const newTrack = await Music.create({
            trackID,
            songTitle,
            artistName,
            albumName,
            genre,
            duration,
            releaseYear
        });
        
        res.status(201).json(newTrack);
    } catch (error) {
        console.error('Error creating track:', error);
        res.status(500).json({ error: 'Failed to create track' });
    }
});

// PUT /api/music_library.db/:id - Update existing track
app.put('/api/music_library.db/:id', async (req, res) => {
    try {
        const { songTitle, artistName, albumName, genre, duration, releaseYear } = req.body;

        const [updatedRowsCount] = await Music.update(
            { songTitle, artistName, albumName, genre, duration, releaseYear },
            { where: { trackID: req.params.id } }
        );

        if (updatedRowsCount === 0) {
            return res.status(404).json({ error: 'Track not found' });
        }

        const updatedTrack = await Music.findByPk(req.params.id);
        res.json(updatedTrack);
    } catch (error) {
        console.error('Error updating track:', error);
        res.status(500).json({ error: 'Failed to update track' });
    }
});

// DELETE /api/music_library.db/:id - Delete track
app.delete('/api/music_library.db/:id', async (req, res) => {
    try {
        const deletedRowsCount = await Music.destroy({ where: { trackID: req.params.id } });

        if (deletedRowsCount === 0) {
            return res.status(404).json({ error: 'Track not found' });
        }

        res.json({ message: 'Track deleted successfully' });
    } catch (error) {
        console.error('Error deleting track:', error);
        res.status(500).json({ error: 'Failed to delete track' });
    }
});

