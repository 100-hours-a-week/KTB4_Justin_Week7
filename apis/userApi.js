import { apiRequest } from "./apiClient.js";

export async function getUser(userId) {
    return apiRequest(`/users/${userId}`);
}

export async function updateUser(userId, request) {
    return apiRequest(`/users/${userId}`, "PATCH", request);
}

export async function updatePassword(userId, request) {
    return apiRequest(`/users/${userId}/password`, "PATCH", request);
}

export async function deleteUser(userId) {
    return apiRequest(`/users/${userId}`, "DELETE");
}