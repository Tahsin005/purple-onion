import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { blogApi } from '../services/api';
import { ArrowUp, TriangleAlert, Clock, ChevronLeft, RefreshCw } from 'lucide-react';
import './BlogPost.css';
import 'highlight.js/styles/github-dark.css';

const BlogPost = ({ slug, onBack }) => {
    const [post, setPost] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchPost();
    }, [slug]);

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const fetchPost = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await blogApi.getBySlug(slug);
            setPost(data);
        } catch (err) {
            console.error('Failed to fetch post:', err);
            setError('Failed to load blog post');
        } finally {
            setLoading(false);
        }
    };

    const getCanonicalUrl = () => `${window.location.origin}/post/${slug}`;

    if (loading) {
        return (
            <div className="blog-post-page post-skeleton">
                <div className="sk-back skeleton" />

                <div className="sk-hero skeleton" />

                <div className="sk-title-1 skeleton" />
                <div className="sk-title-2 skeleton" />
                <div className="sk-meta skeleton" />

                {[100, 90, 100, 80, 100, 70, 100, 85].map((w, i) => (
                    <div key={i} className="sk-body-line skeleton" style={{ width: `${w}%` }} />
                ))}
            </div>
        );
    }

    if (error || !post) {
        return (
            <div className="blog-post-page">
                <button onClick={onBack} className="back-button">
                    <ChevronLeft size={15} /> Back
                </button>
                <div className="error-state" style={{ marginTop: '2rem' }}>
                    <div className="error-icon-container">
                        <TriangleAlert size={52} strokeWidth={1.5} />
                    </div>
                    <h2>Post not found</h2>
                    <p>{error || 'The post you are looking for does not exist.'}</p>
                    <button onClick={onBack} className="btn-retry">
                        <RefreshCw size={14} /> Back to Blog
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="blog-post-page">
            <Helmet>
                <title>{post.title} — PurpleOnion.sh</title>
                <meta name="description" content={post.excerpt} />
                <link rel="canonical" href={getCanonicalUrl()} />
                <meta property="og:type" content="article" />
                <meta property="og:url" content={getCanonicalUrl()} />
                <meta property="og:title" content={post.title} />
                <meta property="og:description" content={post.excerpt} />
                {post.images && post.images.length > 0 && (
                    <meta property="og:image" content={post.images[0].proxyURL} />
                )}
                <meta name="twitter:card" content="summary_large_image" />
                <meta name="twitter:url" content={getCanonicalUrl()} />
                <meta name="twitter:title" content={post.title} />
                <meta name="twitter:description" content={post.excerpt} />
                {post.images && post.images.length > 0 && (
                    <meta name="twitter:image" content={post.images[0].proxyURL} />
                )}
            </Helmet>

            <button onClick={onBack} className="back-button">
                <ChevronLeft size={15} /> All Posts
            </button>

            {post.images && post.images.length > 0 && (
                <div className="post-hero">
                    <img
                        src={post.images[0].proxyURL}
                        alt={post.title}
                    />
                </div>
            )}

            <article className="post-article">
                <header className="post-header">
                    <h1 className="post-title">{post.title}</h1>

                    <div className="post-meta-row">
                        <span className="post-reading-time">
                            <Clock size={13} />
                            {post.readingTime} min read
                        </span>
                    </div>

                    {post.tags && post.tags.length > 0 && (
                        <div className="post-tags">
                            {post.tags.map(tag => (
                                <span key={tag} className="post-tag">{tag}</span>
                            ))}
                        </div>
                    )}
                </header>

                <div className="post-body">
                    <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        rehypePlugins={[rehypeHighlight]}
                    >
                        {post.body}
                    </ReactMarkdown>
                </div>

                {post.images && post.images.length > 1 && (
                    <div className="post-gallery">
                        <h3>Gallery</h3>
                        <div className="gallery-grid">
                            {post.images.slice(1).map((image, index) => (
                                <div key={index} className="gallery-item">
                                    <img
                                        src={image.proxyURL}
                                        alt={`${post.title} — Image ${index + 2}`}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </article>

            <button
                onClick={scrollToTop}
                className="scroll-top-btn"
                aria-label="Scroll to top"
            >
                <ArrowUp size={18} />
            </button>
        </div>
    );
};

export default BlogPost;
