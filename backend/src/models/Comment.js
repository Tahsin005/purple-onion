import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema({
  blogSlug: {
    type: String,
    required: true,
    index: true
  },
  parentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Comment',
    default: null,
    index: true
  },
  authorId: {
    type: String,
    required: true
  },
  authorName: {
    type: String,
    required: true,
    default: 'Anonymous User'
  },
  content: {
    type: String,
    required: true
  },
  upvotes: {
    type: Number,
    default: 0
  },
  depth: {
    type: Number,
    default: 0,
    max: 2
  }
}, {
  timestamps: true
});

export const Comment = mongoose.model('Comment', commentSchema);
