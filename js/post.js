import { initProfileDropdown } from "./components/header.js";
import { openConfirmModal } from "./components/confirmModal.js";
import { formatDate, formatCount, sortByNewest } from "./components/formatHelper.js";
import { getApiErrorMessage } from "./components/apiError.js";
import { getPost, deletePost } from "../apis/postApi.js";
import { getComments, createComment, deleteComment, updateComment } from "../apis/commentApi.js";
import { likePost, unlikePost } from "../apis/postLikeApi.js";

initProfileDropdown();

const backButton = document.querySelector("#back-btn");
const editPostButton = document.querySelector("#edit-post-btn");
const deletePostButton = document.querySelector("#delete-post-btn");
const commentList = document.querySelector("#comment-list");
const commentForm = document.querySelector("#comment-form");
const commentContent = document.querySelector("#comment-content");
const commentSubmitButton = document.querySelector("#comment-submit-btn");
const commentCardTemplate = document.querySelector("#comment-template");
const likeButton = document.querySelector("#like-btn");
const likeCount = document.querySelector("#like-count");
const viewCount = document.querySelector("#view-count");
const commentCount = document.querySelector("#comment-count");

const userId = Number(localStorage.getItem("userId"));
const params = new URLSearchParams(location.search);
const postId = params.get("id");

let editingCommentId = null;
let isLiked = false;
let currentLikeCount = 0;

if (!postId) {
    alert("잘못된 접근입니다.");
    location.replace("./posts.html");
} else {
    backButton.addEventListener("click", () => {
        history.back();
    });

    editPostButton.addEventListener("click", () => {
        location.href = `./edit-post.html?id=${postId}`;
    });

    deletePostButton.addEventListener("click", () => {
        openConfirmModal({
            title: "게시글을 삭제하시겠습니까?",
            onConfirm: () => removePost(),
        });
    });

    commentContent.addEventListener("input", () => {
        commentSubmitButton.disabled = !commentContent.value.trim();
    });

    commentForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        if (!commentContent.value.trim()) return;

        if (editingCommentId) {
            await editComment(editingCommentId);
        } else {
            await submitComment();
        }
    });

    likeButton.addEventListener("click", async () => {
        try {
            const request = { user_id: userId };

            if (isLiked) {
                await unlikePost(postId, request);
                currentLikeCount -= 1;
                isLiked = false;
            } else {
                await likePost(postId, request);
                currentLikeCount += 1;
                isLiked = true;
            }

            renderLikeState();
        } catch (error) {
            if (error.message === "already_liked") {
                isLiked = true;
                renderLikeState();
                return;
            }

            alert(getApiErrorMessage(error));
            loadPost();
        }
    });

    commentList.addEventListener("click", async (event) => {
        const editButton = event.target.closest(".comment-edit-btn");
        const deleteButton = event.target.closest(".comment-delete-btn");

        if (editButton) {
            const commentItem = editButton.closest(".comment-item");
            const commentId = commentItem.dataset.commentId;

            editingCommentId = commentId;

            const content = commentItem
                .querySelector(".comment-content")
                .textContent;

            commentContent.value = content;
            commentSubmitButton.disabled = false;
            commentSubmitButton.textContent = "댓글 수정";
            commentContent.focus();

            return;
        }

        if (deleteButton) {
            const commentItem = deleteButton.closest(".comment-item");
            const commentId = commentItem.dataset.commentId;

            openConfirmModal({
                title: "댓글을 삭제하시겠습니까?",
                onConfirm: () => removeComment(commentId),
            });
        }
    });
}

function renderPost(post) {
    document.querySelector("#post-title").textContent = post.title;
    document.querySelector("#post-content").textContent = post.content;
    document.querySelector("#author").textContent = post.author;
    document.querySelector("#post-created-at").textContent = formatDate(post.created_at);

    currentLikeCount = post.like_count ?? 0;
    isLiked = post.liked ?? false;

    viewCount.textContent = formatCount(post.view_count);
    commentCount.textContent = formatCount(post.comment_count);

    renderLikeState();

    const postImage = document.querySelector("#post-image");
    const profileImage = document.querySelector("#author-profile-image");
    const actionButtons = document.querySelector(".post-action-buttons");

    const imageUrl = post.image_urls?.[0];
    if (imageUrl) {
        postImage.src = imageUrl;
        postImage.hidden = false;
    } else {
        postImage.hidden = true;
    }

    profileImage.src = post.author_profile_image;

    if (post.user_id !== userId) {
        actionButtons.style.display = "none";
    }
}

function renderComments(comments) {
    commentList.innerHTML = "";

    comments.forEach((comment) => {
        const card = commentCardTemplate.content.firstElementChild.cloneNode(true);

        card.dataset.commentId = comment.id;
        card.querySelector(".comment-author-profile-image").src = comment.author_profile_image;
        card.querySelector(".comment-author").textContent = comment.author;
        card.querySelector(".comment-created-at").textContent = formatDate(comment.created_at);
        card.querySelector(".comment-content").textContent = comment.content;

        const actionButtons = card.querySelector(".comment-action-buttons");
        if (comment.user_id !== userId) {
            actionButtons.style.display = "none";
        }

        commentList.appendChild(card);
    });
}

function renderLikeState() {
    likeCount.textContent = formatCount(currentLikeCount);

    if (isLiked) {
        likeButton.classList.add("liked");
    } else {
        likeButton.classList.remove("liked");
    }
}

async function loadPost() {
    try {
        const [postResponse, commentsResponse] = await Promise.all([
            getPost(postId, userId),
            getComments(postId),
        ]);

        renderPost(postResponse.data);
        renderComments(sortByNewest(commentsResponse.data));
    } catch (error) {
        alert(getApiErrorMessage(error));
    }
}

async function submitComment() {
    try {
        const request = {
            user_id: userId,
            content: commentContent.value.trim(),
        };

        await createComment(postId, request);

        commentForm.reset();
        commentSubmitButton.disabled = true;

        loadPost();
    } catch (error) {
        alert(getApiErrorMessage(error));
    }
}

async function removeComment(commentId) {
    try {
        const request = { user_id: userId };
        await deleteComment(postId, commentId, request);
        loadPost();
    } catch (error) {
        alert(getApiErrorMessage(error));
    }
}

async function editComment(commentId) {
    try {
        const request = {
            user_id: userId,
            content: commentContent.value.trim(),
        };

        await updateComment(postId, commentId, request);

        editingCommentId = null;
        commentForm.reset();
        commentSubmitButton.disabled = true;
        commentSubmitButton.textContent = "댓글 등록";

        loadPost();
    } catch (error) {
        alert(getApiErrorMessage(error));
    }
}

async function removePost() {
    try {
        const request = { user_id: userId };
        await deletePost(postId, request);
        location.replace("./posts.html");
    } catch (error) {
        alert(getApiErrorMessage(error));
    }
}

loadPost();
