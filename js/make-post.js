import { initProfileDropdown } from "./components/header.js";
import { requireLogin } from "./components/authGuard.js";
import { createPost } from "../apis/postApi.js";
import { uploadImage } from "../apis/uploadApi.js";
import { getApiErrorMessage } from "./components/apiError.js";

if (!requireLogin()) throw new Error();

initProfileDropdown();

const backButton = document.querySelector("#back-btn");
const postForm = document.querySelector("#post-form");
const titleInput = document.querySelector("#title");
const contentInput = document.querySelector("#content");
const imageInput = document.querySelector("#image");
const submitButton = document.querySelector("#submit-btn");

backButton.addEventListener("click", () => {
    history.back();
});

function validatePostForm() {
    const isValid = titleInput.value.trim() && contentInput.value.trim();
    submitButton.disabled = !isValid;
}

titleInput.addEventListener("input", validatePostForm);
contentInput.addEventListener("input", validatePostForm);

postForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const request = {
        title: titleInput.value.trim(),
        content: contentInput.value.trim(),
    };

    try {
        if (imageInput.files[0]){
            const uploaded = await uploadImage(imageInput.files[0]);
            request.image_urls = [uploaded.data.url];
        }

        await createPost(request);

        location.href = "./posts.html";
    } catch (error) {
        alert(getApiErrorMessage(error));
    }
});
