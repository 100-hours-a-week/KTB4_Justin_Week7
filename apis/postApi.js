import { apiRequest } from "./apiClient.js";

export const getPosts = () => {
    return apiRequest("/posts", "GET");
};

export const getPost = (postId, userId) => {
    const query = userId ? `?user_id=${userId}` : "";
    return apiRequest(`/posts/${postId}${query}`, "GET");
};

export const createPost = (request) => {
    return apiRequest("/posts", "POST", request);
};

export const updatePost = (postId, request) => {
    return apiRequest(`/posts/${postId}`, "PATCH", request);
};

export const deletePost = (postId, request) => {
    return apiRequest(`/posts/${postId}`, "DELETE", request);
};
