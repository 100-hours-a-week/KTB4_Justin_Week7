import { initProfileDropdown, setHeaderProfileImage } from "./components/header.js";
import { requireLogin } from "./components/authGuard.js";
import { getUser, updateUser, deleteUser } from "../apis/userApi.js";
import { uploadImage } from "../apis/uploadApi.js";
import { getApiErrorMessage } from "./components/apiError.js";
import { openConfirmModal } from "./components/confirmModal.js";

if (!requireLogin()) throw new Error();

initProfileDropdown();

const editProfileForm = document.querySelector("#edit-profile-form");
const profileImageInput = document.querySelector("#profile-image");
const profilePreview = document.querySelector("#profile-preview");
const deleteUserButton = document.querySelector("#delete-user-btn");
const userId = Number(localStorage.getItem("userId"));
const emailInput = document.querySelector("#email");
const nicknameInput = document.querySelector("#nickname");
const toast = document.querySelector("#toast");

let profileFile = null;
let profileUrl = "";
let profileImage = "";

profileImageInput.addEventListener("change", () => {
    profileFile = profileImageInput.files[0];
    if (!profileFile) return;

    if (profileUrl) URL.revokeObjectURL(profileUrl);
    

    profileUrl = URL.createObjectURL(profileFile);
    profilePreview.src = profileUrl;
});

editProfileForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    try {
        if (profileFile && profileFile.size > 0) {
            const uploaded = await uploadImage(profileFile);
            profileImage = uploaded.data.url;
        }

        const request = {
            nickname: nicknameInput.value.trim(),
            profile_image: profileImage,
        };

        const response = await updateUser(userId, request);
        const updatedUser = response.data;

        profileFile = null;
        profileImage = updatedUser.profile_image;
        localStorage.setItem("nickname", updatedUser.nickname);
        localStorage.setItem("profileImage", profileImage);
        setHeaderProfileImage(profileImage);
        profilePreview.src = profileImage;

        toast.hidden = false;
        setTimeout(() => {
            toast.hidden = true;
        }, 2000);
    } catch (error) {
        alert(getApiErrorMessage(error));
    }
});

deleteUserButton.addEventListener("click", () => {
    openConfirmModal({
        title: "회원탈퇴 하시겠습니까?",
        description: "작성된 게시글과 댓글은 알 수 없음으로 표시됩니다.",
        onConfirm: async () => {
            try {
                await deleteUser(userId);

                localStorage.removeItem("userId");
                localStorage.removeItem("nickname");
                localStorage.removeItem("profileImage");

                location.href = "./login.html";
            } catch (error) {
                alert(getApiErrorMessage(error));
            }
        },
    });
});

async function loadUser() {
    try {
        const response = await getUser(userId);
        const user = response.data;

        emailInput.textContent = user.email ?? "";
        nicknameInput.value = user.nickname;
        profileImage = user.profile_image;
        profilePreview.src = user.profile_image;
    } catch (error) {
        alert(getApiErrorMessage(error));
    }
}

loadUser();
