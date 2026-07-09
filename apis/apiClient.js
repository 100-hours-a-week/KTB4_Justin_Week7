const BASE_URL = "http://localhost:8080";

function clearAuthStorage() {
    localStorage.removeItem("userId");
    localStorage.removeItem("nickname");
    localStorage.removeItem("profileImage");
    localStorage.removeItem("accessToken");
}

async function sendRequest(url, method, body, isFormData) {
    const accessToken = localStorage.getItem("accessToken");
    const headers = {
        ...(isFormData ? {} : { "Content-Type": "application/json" }),
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    };

    const response = await fetch(BASE_URL + url, {
        method,
        headers,
        body: isFormData ? body : body ? JSON.stringify(body) : null,
    });

    if (
        (response.status === 401 || response.status === 403) &&
        !url.startsWith("/auth/")
    ) {
        alert("로그인이 필요합니다.");
        clearAuthStorage();
        window.location.href = "./login.html";
    }

    return response;
}

export async function apiRequest(url, method = "GET", body = null) {
    const isFormData = body instanceof FormData;
    const response = await sendRequest(url, method, body, isFormData);

    if (!response.ok) {
        let message = "API 요청 실패";

        try {
            const errorBody = await response.json();
            message = errorBody.message ?? message;
        } catch {
        }

        const error = new Error(message);
        error.status = response.status;
        throw error;
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
}
