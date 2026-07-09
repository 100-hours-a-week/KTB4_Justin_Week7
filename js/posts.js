import { initProfileDropdown } from "./components/header.js";
import { requireLogin } from "./components/authGuard.js";
import { formatDate, formatCount, sortByNewest } from "./components/formatHelper.js";
import { getPosts } from "../apis/postApi.js";

if (!requireLogin()) throw new Error();

initProfileDropdown();

const writePostButton = document.querySelector("#write-post-btn");
const postList = document.querySelector("#post-list");
const postCardTemplate = document.querySelector("#post-card-template");

writePostButton.addEventListener("click", () => {
    if (!requireLogin()) return;
    location.href = "./make-post.html";
});

function renderPosts(posts) {
    postList.innerHTML = "";

    posts.forEach((post) => {
        const card = postCardTemplate.content.firstElementChild.cloneNode(true);

        card.dataset.postId = post.id;
        card.querySelector(".post-title").textContent = post.title;
        card.querySelector(".post-date").textContent = formatDate(post.created_at);
        card.querySelector(".like-count").textContent = formatCount(post.like_count);
        card.querySelector(".comment-count").textContent = formatCount(post.comment_count);
        card.querySelector(".view-count").textContent = formatCount(post.view_count);
        card.querySelector(".author").textContent = post.author;

        const profileImage = card.querySelector(".author-profile-image");
        profileImage.src = post.author_profile_image;

        postList.appendChild(card);
    });
}

async function loadPosts() {
    const response = await getPosts();
    renderPosts(sortByNewest(response.data));
}

postList.addEventListener("click", (event) => {
    const postLink = event.target.closest(".post-link");
    if (!postLink) return;

    const postCard = postLink.closest(".post-card");
    const postId = postCard.dataset.postId;

    location.href = `./post.html?id=${postId}`;
});

loadPosts();
