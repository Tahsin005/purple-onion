import express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import dotenv from 'dotenv';
import { login, bot } from '../src/discord/client.js';
import blogRoutes from '../src/routes/blogs.js';
import rssRoutes from '../src/routes/rss.js';
import ttsRoutes from '../src/routes/tts.js';
import { getProjection } from '../src/projections/state.js';
import mongoose from 'mongoose';
import { Blog } from '../src/models/Blog.js';

dotenv.config();

if (process.env.MONGO_URI) {
    mongoose.connect(process.env.MONGO_URI)
        .then(async () => {
            console.log('Connected to MongoDB in serverless!');
            try {
                await Blog.syncIndexes();
            } catch (indexErr) {
                console.error('Error syncing indexes:', indexErr);
            }
        })
        .catch(err => console.error('MongoDB connection error:', err));
}

const app = express();
app.use(cors());
app.use(bodyParser.json());

let botReadyPromise = null;

const ensureBotReady = async (req, res, next) => {
    if (req.path === '/health') return next();
    
    try {
        if (bot.isReady()) {
            return next();
        }
        if (!botReadyPromise) {
            botReadyPromise = login().then(() => {
                console.log('Discord bot is ready in serverless!');
            });
        }
        await botReadyPromise;
        next();
    } catch (err) {
        console.error('Failed to init bot:', err);
        return res.status(503).json({ error: 'Service initializing failed' });
    }
};

app.use(ensureBotReady);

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
app.use('/tts', ttsRoutes);

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).send('Something broke!');
});

export default app;
