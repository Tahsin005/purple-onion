import { useState, useEffect, useRef } from 'react';
import { Helmet } from 'react-helmet';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { blogApi } from '../services/api';
import toast from 'react-hot-toast';
import { ArrowUp, TriangleAlert, Clock, ChevronLeft, RefreshCw, Play, Pause, Link as LinkIcon, Check, Loader2, Heart, Eye } from 'lucide-react';
import CommentSection from './Comments/CommentSection';
import './BlogPost.css';
import 'highlight.js/styles/github-dark.css';

const BlogPost = ({ slug, onBack }) => {
    const [post, setPost] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isAudioLoading, setIsAudioLoading] = useState(false);
    const [reactionCount, setReactionCount] = useState(0);
    const [isLiking, setIsLiking] = useState(false);
    const audioRef = useRef(null);
    const nextAudioRef = useRef(null);
    const ttsStateRef = useRef({ totalChunks: 0, currentChunk: 0, cancelled: false });

    const cleanupAudio = () => {
        ttsStateRef.current.cancelled = true;
        if (audioRef.current) {
            audioRef.current.onended = null;
            audioRef.current.onerror = null;
            audioRef.current.pause();
            audioRef.current = null;
        }
        if (nextAudioRef.current) {
            nextAudioRef.current.audio.pause();
            nextAudioRef.current.audio.src = '';
            nextAudioRef.current = null;
        }
        setIsPlaying(false);
        setIsAudioLoading(false);
    };

    useEffect(() => {
        fetchPost();
        return () => {
            cleanupAudio();
        };
    }, [slug]);

    const getDurationText = () => {
        if (!post || !post.body) return '0:00';
        const wordCount = post.body.split(/\s+/).length;
        const durationSeconds = Math.ceil((wordCount / 150) * 60);
        const minutes = Math.floor(durationSeconds / 60);
        const seconds = durationSeconds % 60;
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    };

    const preloadChunk = (baseUrl, postSlug, chunkIndex, totalChunks) => {
        if (chunkIndex >= totalChunks) {
            nextAudioRef.current = null;
            return;
        }
        const nextAudio = new Audio(`${baseUrl}/tts/${postSlug}?chunk=${chunkIndex}`);
        nextAudio.preload = 'auto';
        nextAudio.load();
        nextAudioRef.current = { index: chunkIndex, audio: nextAudio };
    };

    const playChunk = (baseUrl, postSlug, chunkIndex, totalChunks) => {
        if (ttsStateRef.current.cancelled) return;

        let audio;
        if (nextAudioRef.current && nextAudioRef.current.index === chunkIndex) {
            audio = nextAudioRef.current.audio;
            nextAudioRef.current = null;
        } else {
            audio = new Audio(`${baseUrl}/tts/${postSlug}?chunk=${chunkIndex}`);
        }

        ttsStateRef.current.currentChunk = chunkIndex;
        setIsAudioLoading(true);

        audio.onplaying = () => setIsAudioLoading(false);
        audio.onwaiting = () => setIsAudioLoading(true);
        audio.onended = () => {
            if (ttsStateRef.current.cancelled) return;
            const nextIndex = chunkIndex + 1;
            if (nextIndex < totalChunks) {
                playChunk(baseUrl, postSlug, nextIndex, totalChunks);
            } else {
                audioRef.current = null;
                setIsPlaying(false);
                setIsAudioLoading(false);
            }
        };
        audio.onerror = () => {
            if (ttsStateRef.current.cancelled) return;
            cleanupAudio();
            alert('Failed to load audio for this post.');
        };

        audioRef.current = audio;
        preloadChunk(baseUrl, postSlug, chunkIndex + 1, totalChunks);

        audio.play().then(() => {
            if (!ttsStateRef.current.cancelled) {
                setIsPlaying(true);
            }
        }).catch(err => {
            if (ttsStateRef.current.cancelled) return;
            console.error('Error playing audio:', err);
            cleanupAudio();
            alert('Failed to load audio for this post.');
        });
    };

    const toggleListen = async () => {
        if (audioRef.current) {
            if (isPlaying) {
                audioRef.current.pause();
                setIsPlaying(false);
            } else {
                audioRef.current.play().then(() => {
                    setIsPlaying(true);
                }).catch(err => {
                    console.error('Error resuming audio:', err);
                    cleanupAudio();
                    alert('Failed to load audio for this post.');
                });
            }
            return;
        }

        const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';
        ttsStateRef.current = { totalChunks: 0, currentChunk: 0, cancelled: false };
        setIsAudioLoading(true);

        try {
            const res = await fetch(`${baseUrl}/tts/${post.slug}/info`);
            if (!res.ok) {
                throw new Error(`TTS info failed with ${res.status}`);
            }
            const { totalChunks } = await res.json();
            if (!totalChunks) {
                throw new Error('No audio chunks available');
            }
            if (ttsStateRef.current.cancelled) return;
            ttsStateRef.current.totalChunks = totalChunks;
            playChunk(baseUrl, post.slug, 0, totalChunks);
        } catch (err) {
            if (ttsStateRef.current.cancelled) return;
            console.error('Error initializing audio:', err);
            cleanupAudio();
            alert('Failed to load audio for this post.');
        }
    };

    const handleShare = async () => {
        const url = getCanonicalUrl();
        try {
            await navigator.clipboard.writeText(url);
            toast.success('Link copied to clipboard!');
        } catch (err) {
            console.error('Failed to copy text: ', err);
        }
    };

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const fetchPost = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await blogApi.getBySlug(slug);
            setPost(data);
            setReactionCount(data.reactionCount || 0);
        } catch (err) {
            console.error('Failed to fetch post:', err);
            setError('Failed to load blog post');
        } finally {
            setLoading(false);
        }
    };

    const handleLike = async () => {
        if (isLiking) return;
        try {
            setIsLiking(true);
            const response = await blogApi.likePost(slug);
            setReactionCount(response.reactionCount);
            toast.success('Upvoted!');
        } catch (error) {
            console.error('Failed to upvote post:', error);
            toast.error('Failed to upvote post');
        } finally {
            setIsLiking(false);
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
                            <Clock size={13} style={{ marginRight: '0.35rem' }} />
                            {post.readingTime} min read
                        </span>
                        <span className="post-view-count" style={{ marginLeft: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                            <Eye size={13} />
                            {post.viewCount || 0} views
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

                <div className="post-actions">
                    <div className="post-actions-left">
                        <button className="listen-btn" onClick={toggleListen} disabled={isAudioLoading} aria-label={isPlaying ? "Pause article" : "Listen to article"}>
                            <div className="play-icon-wrapper">
                                {isAudioLoading ? (
                                    <Loader2 size={16} className="spin-animation" />
                                ) : isPlaying ? (
                                    <Pause size={16} fill="currentColor" />
                                ) : (
                                    <Play size={16} fill="currentColor" />
                                )}
                            </div>
                            <span>{isAudioLoading ? 'Loading audio...' : 'Listen to article'}</span>
                        </button>
                        <div className="listen-divider"></div>
                        <span className="listen-duration">{getDurationText()}</span>
                    </div>
                    <div className="post-actions-right">
                        <button className="share-btn" onClick={handleLike} disabled={isLiking} style={{ marginRight: '10px' }}>
                            <ArrowUp size={16} color={reactionCount > 0 ? "hsl(var(--primary))" : "currentColor"} strokeWidth={reactionCount > 0 ? 3 : 2} />
                            <span>{reactionCount > 0 ? reactionCount : 'Upvote'}</span>
                        </button>
                        <button className="share-btn" onClick={handleShare}>
                            <LinkIcon size={16} />
                            <span>Share</span>
                        </button>
                    </div>
                </div>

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

            <CommentSection slug={slug} />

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
