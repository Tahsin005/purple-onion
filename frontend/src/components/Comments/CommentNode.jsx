import { useState } from 'react';
import { ArrowUp, Reply } from 'lucide-react';
import CommentForm from './CommentForm';

const CommentNode = ({ comment, childrenNodes, currentUserId, defaultName, onReply, onUpvote }) => {
    const [isReplying, setIsReplying] = useState(false);
    const [isUpvoting, setIsUpvoting] = useState(false);
    const isOwner = currentUserId === comment.authorId;

    const handleUpvote = async () => {
        if (isUpvoting) return;
        setIsUpvoting(true);
        await onUpvote(comment._id);
        setIsUpvoting(false);
    };

    const handleReplySubmit = async (name, content) => {
        await onReply(comment._id, name, content);
        setIsReplying(false);
    };

    const formattedDate = new Date(comment.createdAt).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });

    return (
        <div className="comment-node">
            <div className="comment-content-wrapper">
                <div className="comment-header">
                    <div className="comment-author-info">
                        <span className="comment-author-name">{comment.authorName}</span>
                        {isOwner && <span className="comment-owner-badge">(You)</span>}
                        <span className="comment-date">{formattedDate}</span>
                    </div>
                </div>
                <div className="comment-body">
                    {comment.content}
                </div>
                <div className="comment-actions">
                    <button
                        className={`comment-action-btn upvote-btn ${comment.upvotes > 0 ? 'is-active' : ''}`}
                        onClick={handleUpvote}
                        disabled={isUpvoting}
                    >
                        <ArrowUp size={14} strokeWidth={comment.upvotes > 0 ? 2.5 : 2} aria-hidden="true" />
                        <span>{comment.upvotes > 0 ? comment.upvotes : 'Upvote'}</span>
                    </button>
                    {comment.depth < 2 && (
                        <button className="comment-action-btn reply-btn" onClick={() => setIsReplying(!isReplying)}>
                            <Reply size={14} aria-hidden="true" />
                            <span>Reply</span>
                        </button>
                    )}
                </div>
            </div>

            {isReplying && (
                <div className="comment-reply-form-container">
                    <CommentForm
                        defaultName={defaultName}
                        isReply={true}
                        onSubmit={handleReplySubmit}
                        onCancel={() => setIsReplying(false)}
                    />
                </div>
            )}

            {childrenNodes && childrenNodes.length > 0 && (
                <div className="comment-children">
                    {childrenNodes}
                </div>
            )}
        </div>
    );
};

export default CommentNode;
