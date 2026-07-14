import express from 'express';
import { Feed } from 'feed';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { getProjection } from '../projections/state.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const XSL_PATH = join(__dirname, '../../../public/feed.xsl');

const buildExcerpt = (post) => {
    if (post.excerpt && post.excerpt.trim().length > 0) {
        return post.excerpt.trim();
    }

    const raw = (post.body || '')
        .replace(/!\[.*?\]\(.*?\)/g, '')
        .replace(/\[([^\]]+)\]\(.*?\)/g, '$1')
        .replace(/<[^>]+>/g, '')
        .replace(/[#*`_~>|]/g, '')
        .replace(/\s+/g, ' ')
        .trim();

    if (raw.length <= 280) return raw;

    const truncated = raw.slice(0, 280);
    const lastSpace = truncated.lastIndexOf(' ');
    return (lastSpace > 0 ? truncated.slice(0, lastSpace) : truncated) + '…';
};

const router = express.Router();

router.get('/feed.xsl', (req, res) => {
    res.set('Content-Type', 'text/xsl');
    res.sendFile(XSL_PATH);
});

const FEED_CONFIG = {
    title: 'Purple Onion',
    description: 'Peeling Back Software Engineering',
    id: 'https://purpleonion.vercel.app',
    link: 'https://purpleonion.vercel.app',
    language: 'en',
    favicon: 'https://purpleonion.vercel.app/purple-onion.png'
};

router.get('/rss.xml', async (req, res) => {
    try {
        const state = await getProjection();
        const posts = Object.values(state.blogPosts || {});
        
        const publishedPosts = posts
            .filter(post => post.published)
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        const feed = new Feed({
            title: FEED_CONFIG.title,
            description: FEED_CONFIG.description,
            id: FEED_CONFIG.id,
            link: FEED_CONFIG.link,
            language: FEED_CONFIG.language,
            image: FEED_CONFIG.favicon,
            favicon: FEED_CONFIG.favicon,
            copyright: `© ${new Date().getFullYear()} Purple Onion. All rights reserved.`,
            updated: new Date(),
            generator: 'Purple Onion RSS Generator',
            feedLinks: {
                rss2: `${FEED_CONFIG.link}/rss.xml`
            },
            author: {
                name: 'MD. Tahsin Ferdous',
                link: FEED_CONFIG.link
            }
        });

        publishedPosts.forEach(post => {
            const postUrl = `${FEED_CONFIG.link}/blog/${post.slug}`;
            
            feed.addItem({
                title: post.title,
                id: postUrl,
                link: postUrl,
                description: buildExcerpt(post),
                author: [{ 
                    name: 'MD. Tahsin Ferdous',
                    link: FEED_CONFIG.link
                }],
                date: new Date(post.createdAt),
                image: post.images && post.images.length > 0 
                    ? post.images[0].proxyURL 
                    : undefined
            });
        });

        const rawXml = feed.rss2();
        const styledXml = rawXml.replace(
            '<?xml version="1.0" encoding="utf-8"?>',
            '<?xml version="1.0" encoding="utf-8"?>\n<?xml-stylesheet type="text/xsl" href="/feed.xsl"?>'
        );

        res.set('Content-Type', 'application/rss+xml; charset=utf-8');
        res.send(styledXml);
    } catch (error) {
        console.error('[RSS Feed] Error generating RSS feed:', error);
        res.status(500).json({ error: 'Failed to generate RSS feed' });
    }
});

export default router;
