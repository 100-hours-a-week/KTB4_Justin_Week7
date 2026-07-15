import { initProfileDropdown } from "./components/header.js";
import { requireLogin } from "./components/authGuard.js";
import { formatCount, sortByNewest } from "./components/formatHelper.js";
import { getPosts } from "../apis/postApi.js";

initProfileDropdown();

const postList = document.querySelector("#post-list");
const postEmpty = document.querySelector("#post-empty");
const postCardTemplate = document.querySelector("#post-card-template");
const searchInput = document.querySelector("#post-search");
const searchTab = document.querySelector(".nav-search");
const postsTab = document.querySelector(".nav-posts");

function goToWritePage() {
  if (!requireLogin()) return;
  location.href = "./make-post.html";
}

document.querySelector("#header-write-post-btn").addEventListener("click", goToWritePage);

searchTab.addEventListener("click", () => {
  postsTab.classList.remove("active");
  searchTab.classList.add("active");
  searchInput.focus({ preventScroll: true });
});

function parseTrackTitle(value) {
  const title = String(value ?? "").trim();
  const separatorIndex = title.indexOf("-");

  if (separatorIndex < 0) {
    return { artist: "", title };
  }

  return {
    artist: title.slice(0, separatorIndex).trim(),
    title: title.slice(separatorIndex + 1).trim(),
  };
}

function renderPosts(posts) {
  postList.innerHTML = "";

  posts.forEach((post) => {
    const card = postCardTemplate.content.firstElementChild.cloneNode(true);
    const thumbnail = card.querySelector(".post-thumbnail");
    const profileImage = card.querySelector(".author-profile-image");
    const thumbnailUrl = post.image_url || "";
    const track = parseTrackTitle(post.title);

    card.dataset.postId = post.id;
    card.querySelector(".track-title").textContent = track.title;
    card.querySelector(".track-artist").textContent = track.artist;
    card.querySelector(".like-count").textContent = formatCount(post.like_count);
    card.querySelector(".comment-count").textContent = formatCount(post.comment_count);
    card.querySelector(".author").textContent = post.author;

    if (post.liked === true) {
      card.querySelector(".like-stat").classList.add("liked");
      card.querySelector(".like-icon").textContent = "♥";
    }

    if (thumbnailUrl) {
      thumbnail.src = thumbnailUrl;
      thumbnail.alt = `${track.artist} - ${track.title} 앨범 이미지`;
      thumbnail.addEventListener("error", () => thumbnail.removeAttribute("src"), { once: true });
    }

    profileImage.src = post.author_profile_image || "../assets/default-profile.png";
    profileImage.alt = `${post.author} 프로필 이미지`;
    profileImage.addEventListener("error", () => { profileImage.src = "../assets/default-profile.png"; }, { once: true });

    postList.appendChild(card);
  });

  postEmpty.hidden = posts.length > 0;
}

postList.addEventListener("click", (event) => {
  const postLink = event.target.closest(".post-link");
  if (!postLink) return;
  location.href = `./post.html?id=${postLink.closest(".post-card").dataset.postId}`;
});

async function loadPosts() {
  const response = await getPosts();
  renderPosts(sortByNewest(Array.isArray(response.data) ? response.data : []));
}

loadPosts();
