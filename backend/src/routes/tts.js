import express from 'express';
import { Communicate } from 'edge-tts-universal';
import { getProjection } from '../projections/state.js';

const router = express.Router();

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

router.get('/:slug', async (req, res) => {
    try {
        const { slug } = req.params;
        const state = await getProjection();
        const post = state.blogPosts?.[slug];

        if (!post || !post.body) {
            return res.status(404).json({ error: 'Post not found or has no content' });
        }

        const cleanText = stripMarkdown(post.body);

        if (!cleanText) {
            return res.status(400).json({ error: 'No readable text available' });
        }

        res.setHeader('Content-Type', 'audio/mpeg');
        res.setHeader('Transfer-Encoding', 'chunked');

        const communicate = new Communicate(cleanText, { voice: 'en-US-EmmaNeural' });
        
        for await (const chunk of communicate.stream()) {
            if (chunk.type === 'audio' && chunk.data) {
                res.write(chunk.data);
            }
        }
        
        res.end();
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
