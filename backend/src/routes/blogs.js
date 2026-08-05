import express from 'express';
import { getProjection } from '../projections/state.js';
import { Blog } from '../models/Blog.js';
import { Comment } from '../models/Comment.js';

const router = express.Router();

router.get('/', async (req, res) => {
    try {
        const state = await getProjection();
        const posts = Object.values(state.blogPosts || {});

        const publishedPosts = posts.filter(post => post.published);

        const blogsDb = await Blog.find({});
        const blogMap = blogsDb.reduce((acc, blog) => {
            acc[blog.slug] = blog;
            return acc;
        }, {});

        publishedPosts.forEach(post => {
            post.reactionCount = blogMap[post.slug]?.reactionCount || 0;
            post.viewCount = blogMap[post.slug]?.viewCount || 0;
        });

        publishedPosts.sort((a, b) =>
            new Date(b.createdAt) - new Date(a.createdAt)
        );

        res.json(publishedPosts);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch blog posts' });
    }
});

router.get('/:slug', async (req, res) => {
    const { slug } = req.params;

    try {
        const state = await getProjection();
        const post = state.blogPosts?.[slug];

        if (!post) {
            return res.status(404).json({ error: 'Post not found' });
        }

        if (!post.published) {
            return res.status(404).json({ error: 'Post not found' });
        }

        try {
            const blogDb = await Blog.findOneAndUpdate(
                { slug },
                { $inc: { viewCount: 1 } },
                { new: true, upsert: true }
            );
            post.reactionCount = blogDb ? blogDb.reactionCount : 0;
            post.viewCount = blogDb ? blogDb.viewCount : 0;
        } catch (dbErr) {
            console.error('Error fetching reaction/view count:', dbErr);
            post.reactionCount = 0;
            post.viewCount = 0;
        }

        res.json(post);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch blog post' });
    }
});

router.post('/:slug/like', async (req, res) => {
    try {
        const { slug } = req.params;
        const updatedBlog = await Blog.findOneAndUpdate(
            { slug },
            { $inc: { reactionCount: 1 } },
            { new: true, upsert: true }
        );
        res.json({ success: true, reactionCount: updatedBlog.reactionCount });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to update like count' });
    }
});

router.get('/:slug/comments', async (req, res) => {
    try {
        const { slug } = req.params;
        const comments = await Comment.find({ blogSlug: slug }).sort({ createdAt: 1 });
        res.json(comments);
    } catch (error) {
        console.error('Failed to fetch comments:', error);
        res.status(500).json({ error: 'Failed to fetch comments' });
    }
});

router.post('/:slug/comments', async (req, res) => {
    try {
        const { slug } = req.params;
        const { content, authorId, authorName, parentId } = req.body;

        if (!content || !authorId) {
            return res.status(400).json({ error: 'Content and authorId are required' });
        }

        let depth = 0;
        if (parentId) {
            const parent = await Comment.findById(parentId);
            if (!parent) return res.status(404).json({ error: 'Parent comment not found' });
            depth = parent.depth + 1;
            
            if (depth > 2) {
                return res.status(400).json({ error: 'Maximum comment depth reached' });
            }
        }

        const newComment = new Comment({
            blogSlug: slug,
            content,
            authorId,
            authorName: authorName || 'Anonymous',
            parentId: parentId || null,
            depth
        });

        await newComment.save();
        res.status(201).json(newComment);
    } catch (error) {
        console.error('Failed to post comment:', error);
        res.status(500).json({ error: 'Failed to post comment' });
    }
});

router.post('/:slug/comments/:commentId/upvote', async (req, res) => {
    try {
        const { commentId } = req.params;
        const updatedComment = await Comment.findByIdAndUpdate(
            commentId,
            { $inc: { upvotes: 1 } },
            { new: true }
        );
        
        if (!updatedComment) {
            return res.status(404).json({ error: 'Comment not found' });
        }
        
        res.json({ success: true, upvotes: updatedComment.upvotes });
    } catch (error) {
        console.error('Failed to upvote comment:', error);
        res.status(500).json({ error: 'Failed to upvote comment' });
    }
});

export default router;
