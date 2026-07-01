import { apiRequest } from "./apiClient.js";

export const likePost = (postId, request) => {
    return apiRequest(`/posts/${postId}/likes`, "POST", request);
};

export const unlikePost = (postId, data) => {
    return apiRequest(`/posts/${postId}/likes`, "DELETE", data);
};
