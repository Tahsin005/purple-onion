import { useState, useEffect } from 'react';
import { TriangleAlert, Clock, ArrowRight, RefreshCw, Eye, FileText } from 'lucide-react';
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
            <section className="blog-list">
                <div className="section-label">All Posts</div>
                <div className="blog-grid">
                    {[1, 2, 3, 4, 5, 6].map(i => (
                        <div key={i} className="skeleton-card">
                            <div className="sk-line skeleton skeleton-img" />
                            <div className="skeleton-body">
                                <div className="sk-line skeleton" style={{ height: '1.125rem', width: '85%' }} />
                                <div className="sk-line skeleton" style={{ height: '0.75rem', width: '45%' }} />
                                <div className="sk-line skeleton" style={{ height: '0.875rem', width: '100%' }} />
                                <div className="sk-line skeleton" style={{ height: '0.875rem', width: '75%' }} />
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        );
    }

    if (error) {
        return (
            <section className="blog-list">
                <div className="error-state">
                    <div className="error-icon-container">
                        <TriangleAlert size={40} strokeWidth={1.75} aria-hidden="true" />
                    </div>
                    <h2>Something went wrong</h2>
                    <p>{error}</p>
                    <button onClick={fetchPosts} className="btn-retry">
                        <RefreshCw size={15} aria-hidden="true" /> Try Again
                    </button>
                </div>
            </section>
        );
    }

    if (posts.length === 0) {
        return (
            <section className="blog-list">
                <div className="empty-state">
                    <div className="empty-icon-container">
                        <FileText size={40} strokeWidth={1.5} aria-hidden="true" />
                    </div>
                    <h2>No posts yet</h2>
                    <p>Start writing by posting in your Discord blog channel.</p>
                </div>
            </section>
        );
    }

    return (
        <section className="blog-list">
            <div className="section-label">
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
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    onPostClick(post.slug);
                                }
                            }}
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
                                        <Clock size={13} className="meta-icon" aria-hidden="true" />
                                        {post.readingTime} min read
                                    </span>
                                    <span className="view-count">
                                        <Eye size={13} className="meta-icon" aria-hidden="true" />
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
                                    Read article <ArrowRight size={14} className="arrow-icon" aria-hidden="true" />
                                </span>
                            </div>
                        </article>
                    );
                })}
            </div>
        </section>
    );
};

export default BlogList;
