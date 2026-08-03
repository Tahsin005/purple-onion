import express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import dotenv from 'dotenv';
import { login, bot } from './src/discord/client.js';
import blogRoutes from './src/routes/blogs.js';
import rssRoutes from './src/routes/rss.js';
import ttsRoutes from './src/routes/tts.js';
import { getProjection } from './src/projections/state.js';

import mongoose from 'mongoose';
import { Blog } from './src/models/Blog.js';

dotenv.config();

if (process.env.MONGO_URI) {
    mongoose.connect(process.env.MONGO_URI)
        .then(async () => {
            console.log('Connected to MongoDB');
            try {
                await Blog.syncIndexes();
                console.log('MongoDB indexes synced successfully.');
            } catch (indexErr) {
                console.error('Error syncing indexes:', indexErr);
            }
        })
        .catch(err => console.error('MongoDB connection error:', err));
}
const app = express();
app.use(cors());
app.use(bodyParser.json());

app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/state', async (req, res) => {
    try {
        const state = await getProjection();
        res.json(state);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to rebuild state' });
    }
});

app.use('/posts', blogRoutes);
app.use('/', rssRoutes);
app.use('/api/tts', ttsRoutes);

app.post('/upsert', async (req, res) => {
    try {
        const state = await getProjection();
        const posts = state.blogPosts || {};

        let upsertedCount = 0;
        for (const slug of Object.keys(posts)) {
            await Blog.findOneAndUpdate(
                { slug: slug },
                { $setOnInsert: { reactionCount: 0 } },
                { upsert: true, new: true }
            );
            upsertedCount++;
        }

        res.json({ success: true, message: `Upserted ${upsertedCount} blogs.` });
    } catch (error) {
        console.error('Upsert Error:', error);
        res.status(500).json({ error: 'Failed to upsert blogs to DB' });
    }
});

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).send('Something broke!');
});

const PORT = 3001;

login().then(() => {
    app.listen(PORT, () => {
        console.log(`Backend is running on http://localhost:${PORT}`);
    });
}).catch(err => {
    console.error('Failed to login to Discord:', err);
    process.exit(1);
});