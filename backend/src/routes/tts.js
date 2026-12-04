import express from 'express';
import {
    splitTextByByteLength,
    streamEdgeTts,
    synthesizeEdgeTtsChunk,
} from '../services/edgeTts.js';
import { getProjection } from '../projections/state.js';

const router = express.Router();
const CHUNK_CACHE_TTL_MS = 5 * 60 * 1000;
const chunkCache = new Map();

const stripMarkdown = (markdown) => {
    if (!markdown) return '';
    return markdown
        .replace(/\|(.+)\|/g, '') // tables
        .replace(/```[\s\S]*?```/g, '') // code blocks
        .replace(/`([^`]+)`/g, '$1') // inline code
        .replace(/!\[.*?\]\(.*?\)/g, '') // images
        .replace(/\[([^\]]+)\]\(.*?\)/g, '$1') // links
        .replace(/^>\s*\[!.*\]/gm, '') // callouts
        .replace(/^>\s?/gm, '') // blockquotes
        .replace(/^---/gm, '') // hr
        .replace(/^#+\s+/gm, '') // headings
        .replace(/[*_]{1,3}(.*?)[*_]{1,3}/g, '$1') // bold/italic
        .replace(/<\/?[^>]+(>|$)/g, "") // html
        .replace(/\n{3,}/g, '\n\n') // extra newlines
        .trim();
};

async function getPostChunks(slug) {
    const cached = chunkCache.get(slug);
    if (cached && cached.expiresAt > Date.now()) {
        return cached.chunks;
    }

    const state = await getProjection();
    const post = state.blogPosts?.[slug];
    if (!post || !post.body) {
        return null;
    }

    const cleanText = stripMarkdown(post.body);
    if (!cleanText) {
        return [];
    }

    const chunks = splitTextByByteLength(cleanText, 3500);
    chunkCache.set(slug, {
        chunks,
        cleanText,
        expiresAt: Date.now() + CHUNK_CACHE_TTL_MS,
    });
    return chunks;
}

router.get('/:slug/info', async (req, res) => {
    try {
        const chunks = await getPostChunks(req.params.slug);
        if (chunks === null) {
            return res.status(404).json({ error: 'Post not found or has no content' });
        }
        if (chunks.length === 0) {
            return res.status(400).json({ error: 'No readable text available' });
        }
        res.json({ totalChunks: chunks.length });
    } catch (error) {
        console.error('TTS Info Error:', error);
        res.status(500).json({ error: 'Failed to prepare TTS metadata' });
    }
});

router.get('/:slug', async (req, res) => {
    try {
        const { slug } = req.params;
        const chunks = await getPostChunks(slug);

        if (chunks === null) {
            return res.status(404).json({ error: 'Post not found or has no content' });
        }
        if (chunks.length === 0) {
            return res.status(400).json({ error: 'No readable text available' });
        }

        if (req.query.chunk !== undefined) {
            const chunkIndex = Number.parseInt(req.query.chunk, 10);
            if (!Number.isInteger(chunkIndex) || chunkIndex < 0 || chunkIndex >= chunks.length) {
                return res.status(400).json({ error: 'Invalid chunk index' });
            }

            const audioBuffer = await synthesizeEdgeTtsChunk(chunks[chunkIndex], {
                voice: 'en-US-EmmaNeural',
            });
            res.setHeader('Content-Type', 'audio/mpeg');
            res.setHeader('Content-Length', audioBuffer.length);
            res.setHeader('Cache-Control', 'public, max-age=300');
            return res.send(audioBuffer);
        }

        res.setHeader('Content-Type', 'audio/mpeg');
        res.setHeader('Transfer-Encoding', 'chunked');

        for await (const chunk of streamEdgeTts(chunks.join(' '), { voice: 'en-US-EmmaNeural' })) {
            if (res.writableEnded || req.destroyed) break;
            res.write(chunk);
        }

        if (!res.writableEnded) {
            res.end();
        }
    } catch (error) {
        console.error('TTS Streaming Error:', error);
        if (!res.headersSent) {
            res.status(500).json({ error: 'Failed to generate streaming audio' });
        } else {
            res.end(); // End the stream if headers were already sent
        }
    }
});

export default router;
