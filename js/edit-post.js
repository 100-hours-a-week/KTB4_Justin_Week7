import { initProfileDropdown } from "./components/header.js";
import { requireLogin } from "./components/authGuard.js";
import { getPost, updatePost } from "../apis/postApi.js";
import { uploadImage } from "../apis/uploadApi.js";
import { API_ERROR_CODE, getApiErrorMessage } from "./components/apiError.js";

requireLogin();

initProfileDropdown();

const backButton = document.querySelector("#back-btn");
const postForm = document.querySelector("#edit-post-form");
const titleInput = document.querySelector("#title");
const contentInput = document.querySelector("#content");
const imageInput = document.querySelector("#image");
const currentFileName = document.querySelector("#current-file-name");
const submitButton = document.querySelector("#submit-btn");

const params = new URLSearchParams(location.search);
const postId = params.get("id");

let imageUrl = "";

if (!postId) {
    alert("잘못된 접근입니다.");
    location.replace("./posts.html");
}

backButton.addEventListener("click", () => {
    history.back();
});

function validatePostForm() {
    const isValid = titleInput.value.trim() && contentInput.value.trim();
    submitButton.disabled = !isValid;
}

titleInput.addEventListener("input", validatePostForm);
contentInput.addEventListener("input", validatePostForm);

imageInput.addEventListener("change", () => {
    const file = imageInput.files[0];
    currentFileName.textContent = file ? file.name : getFileNameFromUrl(imageUrl) ?? "없음";
});

function getFileNameFromUrl(url) {
    if (!url) return null;
    return url.split("/").pop();
}

async function loadPost() {
    try {
        const response = await getPost(postId);

        titleInput.value = response.data.title;
        contentInput.value = response.data.content;
        imageUrl = response.data.image_url ?? "";

        currentFileName.textContent = getFileNameFromUrl(imageUrl) ?? "없음";

        validatePostForm();
    } catch (error) {
        alert(getApiErrorMessage(error));

        if (error.message === API_ERROR_CODE.POST_NOT_FOUND) {
            location.replace("./posts.html");
        }
    }
}

postForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const request = {
        title: titleInput.value.trim(),
        content: contentInput.value.trim(),
    };

    try {
        if (imageInput.files[0]) {
            const uploaded = await uploadImage(imageInput.files[0]);
            request.image_url = uploaded.data.url;
        } else if (imageUrl) {
            request.image_url = imageUrl;
        }

        await updatePost(postId, request);

        location.href = `./post.html?id=${postId}`;
    } catch (error) {
        alert(getApiErrorMessage(error));
    }
});

loadPost();
