import { useState } from 'react';
import { Send, Loader2 } from 'lucide-react';

const CommentForm = ({ onSubmit, defaultName = '', isReply = false, onCancel }) => {
    const [name, setName] = useState(defaultName);
    const [content, setContent] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!content.trim() || !name.trim()) return;

        setIsSubmitting(true);
        await onSubmit(name, content);
        setIsSubmitting(false);
        setContent('');
    };

    return (
        <form onSubmit={handleSubmit} className={`comment-form ${isReply ? 'reply-form' : ''}`}>
            <div className="comment-form-header">
                <input
                    type="text"
                    placeholder="Your Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="comment-name-input"
                />
            </div>
            <textarea
                placeholder={isReply ? "Write a reply..." : "Write a comment..."}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
                className="comment-textarea"
                rows={isReply ? 2 : 3}
            />
            <div className="comment-form-actions">
                {isReply && (
                    <button type="button" onClick={onCancel} className="cancel-reply-btn">Cancel</button>
                )}
                <button type="submit" disabled={isSubmitting || !content.trim() || !name.trim()} className="submit-comment-btn">
                    {isSubmitting ? <Loader2 size={16} className="spin-animation" /> : <Send size={16} />}
                    {isReply ? "Reply" : "Post Comment"}
                </button>
            </div>
        </form>
    );
};

export default CommentForm;
