const BASE_URL = "http://localhost:8080";

export async function apiRequest(url, method = "GET", body = null) {
    const isFormData = body instanceof FormData;

    const response = await fetch(BASE_URL + url, {
        method,
        headers: isFormData ? {} : { "Content-Type": "application/json" },
        body: isFormData ? body : body ? JSON.stringify(body) : null,
    });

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
