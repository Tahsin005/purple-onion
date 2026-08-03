import mongoose from 'mongoose';

const blogSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    unique: true
  },
  reactionCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

export const Blog = mongoose.model('Blog', blogSchema);
