import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { blogApi } from '../../services/api';
import CommentForm from './CommentForm';
import CommentNode from './CommentNode';
import { MessageSquare } from 'lucide-react';
import './Comments.css';

const generateUUID = () => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        var r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
};

const CommentSection = ({ slug }) => {
    const [comments, setComments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [userId, setUserId] = useState('');
    const [userName, setUserName] = useState('');

    useEffect(() => {
        // Initialize user identity
        let storedId = localStorage.getItem('purple_onion_user_id');
        if (!storedId) {
            storedId = generateUUID();
            localStorage.setItem('purple_onion_user_id', storedId);
        }
        setUserId(storedId);

        const storedName = localStorage.getItem('purple_onion_user_name') || '';
        setUserName(storedName);

        fetchComments();
    }, [slug]);

    const fetchComments = async () => {
        try {
            const data = await blogApi.getComments(slug);
            setComments(data);
        } catch (error) {
            console.error('Failed to fetch comments', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateComment = async (parentId, name, content) => {
        try {
            // Update cached name
            if (name !== userName) {
                localStorage.setItem('purple_onion_user_name', name);
                setUserName(name);
            }

            const newComment = await blogApi.createComment(slug, {
                authorId: userId,
                authorName: name,
                content,
                parentId
            });

            setComments(prev => [...prev, newComment]);
        } catch (error) {
            console.error('Failed to post comment', error);
            toast.error('Failed to post comment. Please try again.');
        }
    };

    const handleUpvote = async (commentId) => {
        try {
            const result = await blogApi.upvoteComment(slug, commentId);
            setComments(prev => prev.map(c => 
                c._id === commentId ? { ...c, upvotes: result.upvotes } : c
            ));
        } catch (error) {
            console.error('Failed to upvote', error);
        }
    };

    // Build the comment tree
    const commentTree = [];
    const commentMap = {};

    comments.forEach(c => {
        commentMap[c._id] = { ...c, children: [] };
    });

    comments.forEach(c => {
        if (c.parentId && commentMap[c.parentId]) {
            commentMap[c.parentId].children.push(commentMap[c._id]);
        } else {
            commentTree.push(commentMap[c._id]);
        }
    });

    const renderCommentTree = (nodes) => {
        return nodes.map(node => (
            <CommentNode
                key={node._id}
                comment={node}
                currentUserId={userId}
                defaultName={userName}
                onReply={(parentId, name, content) => handleCreateComment(parentId, name, content)}
                onUpvote={(commentId) => handleUpvote(commentId)}
                childrenNodes={node.children.length > 0 ? renderCommentTree(node.children) : null}
            />
        ));
    };

    return (
        <div className="comment-section-container">
            <div className="comment-section-header">
                <h3><MessageSquare size={20} /> Comments ({comments.length})</h3>
            </div>

            <div className="comment-main-form">
                <CommentForm
                    defaultName={userName}
                    onSubmit={(name, content) => handleCreateComment(null, name, content)}
                />
            </div>

            {loading ? (
                <div className="comments-loading">Loading comments...</div>
            ) : comments.length === 0 ? (
                <div className="no-comments">
                    No comments yet. Be the first to share your thoughts!
                </div>
            ) : (
                <div className="comments-list">
                    {renderCommentTree(commentTree)}
                </div>
            )}
        </div>
    );
};

export default CommentSection;
