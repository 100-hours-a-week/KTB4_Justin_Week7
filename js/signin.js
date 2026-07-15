import { initProfileDropdown } from "./components/header.js";
import { signup } from "../apis/authApi.js";
import { uploadImage } from "../apis/uploadApi.js";
import { API_ERROR_CODE, getApiErrorMessage } from "./components/apiError.js";

initProfileDropdown();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_RE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,20}$/;

const form = document.querySelector("#signup-form");
const btn = document.querySelector("#signup-btn");
const profile = document.querySelector("#profile-image");
const preview = document.querySelector("#profile-preview");
const icon = document.querySelector("#profile-upload-icon");
const email = document.querySelector("#email");
const password = document.querySelector("#password");
const passwordCheck = document.querySelector("#password-check");
const nickname = document.querySelector("#nickname");
const profileHelper = document.querySelector("#profile-helper-text");
const emailHelper = document.querySelector("#email-helper-text");
const passwordHelper = document.querySelector("#password-helper-text");
const passwordCheckHelper = document.querySelector("#password-check-helper-text");
const nicknameHelper = document.querySelector("#nickname-helper-text");

let profileFile = null;
let profileUrl = null;
let hadProfile = false;

form.noValidate = true;

function emailError() {
    if (!email.value.trim()) return "*이메일을 입력해주세요.";
    if (!EMAIL_RE.test(email.value.trim())) {
        return "* 올바른 이메일 주소 형식을 입력해주세요. (예: example@example.com)";
    }
}

function passwordError() {
    if (!password.value) return "*비밀번호를 입력해주세요";
    if (!PASSWORD_RE.test(password.value)) {
        return "* 비밀번호는 8자 이상, 20자 이하이며, 대문자, 소문자, 숫자, 특수문자를 각각 최소 1개 포함해야 합니다.";
    }
    if (passwordCheck.value && password.value !== passwordCheck.value) {
        return "* 비밀번호가 다릅니다.";
    }
}

function passwordCheckError() {
    if (!passwordCheck.value) return "* 비밀번호를 한 번 더 입력해주세요";
    if (password.value !== passwordCheck.value) return "* 비밀번호가 다릅니다.";
}

function nicknameError() {
    if (!nickname.value.trim()) return "* 닉네임을 입력해주세요.";
    if (/\s/.test(nickname.value)) return "* 띄어쓰기를 없애주세요";
    if (nickname.value.length > 10) return "* 닉네임은 최대 10자 까지 작성 가능합니다.";
}

function profileError() {
    if (!profileFile) return "* 프로필 사진을 추가해주세요.";
}

function isValid() {
    return !(
        profileError() ||
        emailError() ||
        passwordError() ||
        passwordCheckError() ||
        nicknameError()
    );
}

function refreshButton() {
    const ok = isValid();
    btn.disabled = !ok;
    btn.classList.toggle("active", ok);
}

function showError(inputName) {
    if (inputName === "email") emailHelper.textContent = emailError() || "* helper text";
    if (inputName === "password") passwordHelper.textContent = passwordError() || "* helper text";
    if (inputName === "passwordCheck") passwordCheckHelper.textContent = passwordCheckError() || "* helper text";
    if (inputName === "nickname") nicknameHelper.textContent = nicknameError() || "* helper text";
    if (inputName === "profile") profileHelper.textContent = profileError() || "* helper text";

    refreshButton();
}

function showAllErrors() {
    showError("profile");
    showError("email");
    showError("password");
    showError("passwordCheck");
    showError("nickname");
}

[email, password, passwordCheck, nickname].forEach((input) => {
    input.addEventListener("input", refreshButton);
});

email.addEventListener("blur", () => showError("email"));
password.addEventListener("blur", () => {
    showError("password");
    showError("passwordCheck");
});
passwordCheck.addEventListener("blur", () => {
    showError("password");
    showError("passwordCheck");
});
nickname.addEventListener("blur", () => showError("nickname"));

profile.addEventListener("click", () => {
    hadProfile = !!profileFile;
    profile.value = "";
});

profile.addEventListener("change", () => {
    if (!profile.files[0]) {
        if (hadProfile) clearProfile();
        return;
    }

    setProfile(profile.files[0]);
});

function setProfile(file) {
    if (profileUrl) URL.revokeObjectURL(profileUrl);

    profileFile = file;
    profileUrl = URL.createObjectURL(file);

    preview.src = profileUrl;
    preview.hidden = false;
    icon.hidden = true;

    showError("profile");
}

function clearProfile() {
    if (profileUrl) URL.revokeObjectURL(profileUrl);

    profileFile = null;
    profileUrl = null;
    preview.src = "";
    preview.hidden = true;
    icon.hidden = false;

    showError("profile");
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    showAllErrors();
    if (!isValid()) return;

    try {
        const uploaded = await uploadImage(profileFile);

        await signup({
            email: email.value.trim(),
            password: password.value,
            nickname: nickname.value.trim(),
            profile_image: uploaded.data.url,
        });

        location.href = "./login.html";
    } catch (error) {
        if (error.message === API_ERROR_CODE.USER_ALREADY_EXISTS) {
            emailHelper.textContent = `*${getApiErrorMessage(error)}`;
            return;
        }

        if (error.message === API_ERROR_CODE.NICKNAME_ALREADY_EXISTS) {
            nicknameHelper.textContent = `*${getApiErrorMessage(error)}`;
            return;
        }

        alert(getApiErrorMessage(error));
    }
});

document.querySelector("#back-btn").addEventListener("click", () => history.back());
document.querySelector("#go-login-btn").addEventListener("click", () => {
    location.href = "./login.html";
});

refreshButton();
