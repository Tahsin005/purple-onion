import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001',
});

export const blogApi = {
    getAll: () => api.get('/posts').then(res => res.data),
    getBySlug: (slug) => api.get(`/posts/${slug}`).then(res => res.data),
    likePost: (slug) => api.post(`/posts/${slug}/like`).then(res => res.data),
    getComments: (slug) => api.get(`/posts/${slug}/comments`).then(res => res.data),
    createComment: (slug, data) => api.post(`/posts/${slug}/comments`, data).then(res => res.data),
    upvoteComment: (slug, commentId) => api.post(`/posts/${slug}/comments/${commentId}/upvote`).then(res => res.data),
};

export default api;
