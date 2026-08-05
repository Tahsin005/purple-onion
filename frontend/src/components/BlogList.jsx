import { useState, useEffect } from 'react';
import { TriangleAlert, Clock, ArrowRight, RefreshCw, Eye } from 'lucide-react';
import { blogApi } from '../services/api';
import './BlogList.css';

const BlogList = ({ onPostClick }) => {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchPosts();
    }, []);

    const fetchPosts = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await blogApi.getAll();
            setPosts(data);
        } catch (err) {
            console.error('Failed to fetch posts:', err);
            setError('Failed to load blog posts');
        } finally {
            setLoading(false);
        }
    };

    const extractImageFromBody = (body) => {
        if (!body) return null;
        const imageRegex = /!\[.*?\]\((.*?)\)/;
        const match = body.match(imageRegex);
        return match ? match[1] : null;
    };

    if (loading) {
        return (
            <div className="blog-list">
                <div className="section-label">
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'hsl(var(--primary))', display: 'inline-block' }} />
                    All Posts
                </div>
                <div className="blog-grid">
                    {[1, 2, 3, 4, 5, 6].map(i => (
                        <div key={i} className="skeleton-card">
                            <div className="sk-line skeleton skeleton-img" />
                            <div className="skeleton-body">
                                <div className="sk-line skeleton" style={{ height: '1.1rem', width: '85%' }} />
                                <div className="sk-line skeleton" style={{ height: '0.75rem', width: '40%' }} />
                                <div className="sk-line skeleton" style={{ height: '0.85rem', width: '100%' }} />
                                <div className="sk-line skeleton" style={{ height: '0.85rem', width: '75%' }} />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="blog-list">
                <div className="error-state">
                    <div className="error-icon-container">
                        <TriangleAlert size={56} strokeWidth={1.5} />
                    </div>
                    <h2>Something went wrong</h2>
                    <p>{error}</p>
                    <button onClick={fetchPosts} className="btn-retry">
                        <RefreshCw size={15} /> Try Again
                    </button>
                </div>
            </div>
        );
    }

    if (posts.length === 0) {
        return (
            <div className="blog-list">
                <div className="empty-state">
                    <span className="empty-icon">📝</span>
                    <h2>No posts yet</h2>
                    <p>Start writing by posting in your Discord blog channel!</p>
                </div>
            </div>
        );
    }

    return (
        <div className="blog-list">
            <div className="section-label">
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'hsl(var(--primary))', display: 'inline-block' }} />
                {posts.length} {posts.length === 1 ? 'Post' : 'Posts'}
            </div>
            <div className="blog-grid">
                {posts.map((post) => {
                    const extractedImage = extractImageFromBody(post.body);
                    const featuredImage = post.images && post.images.length > 0
                        ? post.images[0].proxyURL
                        : extractedImage;

                    return (
                        <article
                            key={post.slug}
                            className="blog-card"
                            onClick={() => onPostClick(post.slug)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => e.key === 'Enter' && onPostClick(post.slug)}
                        >
                            {featuredImage && (
                                <div className="blog-card-image">
                                    <img
                                        src={featuredImage}
                                        alt={post.title}
                                        loading="lazy"
                                    />
                                </div>
                            )}
                            <div className="blog-card-content">
                                <h2 className="blog-card-title">{post.title}</h2>

                                <div className="blog-card-meta">
                                    <span className="reading-time">
                                        <Clock size={13} className="meta-icon" />
                                        {post.readingTime} min read
                                    </span>
                                    <span className="view-count" style={{ marginLeft: '1rem', display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--text-secondary, #888)' }}>
                                        <Eye size={13} className="meta-icon" />
                                        {post.viewCount || 0} views
                                    </span>
                                </div>

                                {post.excerpt && (
                                    <p className="blog-card-excerpt">{post.excerpt}</p>
                                )}

                                {post.tags && post.tags.length > 0 && (
                                    <div className="blog-card-tags">
                                        {post.tags.slice(0, 3).map(tag => (
                                            <span key={tag} className="tag">{tag}</span>
                                        ))}
                                    </div>
                                )}

                                <span className="read-more-link">
                                    Read article <ArrowRight size={13} />
                                </span>
                            </div>
                        </article>
                    );
                })}
            </div>
        </div>
    );
};

export default BlogList;
