import { initProfileDropdown } from "./components/header.js";
import { createFormHelper, HELPER_DEFAULTS } from "./components/formHelper.js";
import { getApiErrorMessage } from "./components/apiError.js";
import { login } from "../apis/authApi.js";

initProfileDropdown();

const loginForm = document.querySelector("#login-form");
const emailInput = document.querySelector("#email");
const passwordInput = document.querySelector("#password");
const helper = createFormHelper(document.querySelector("#helper-text"), HELPER_DEFAULTS.email);
const loginButton = document.querySelector("#login-btn");
const goSignupButton = document.querySelector("#go-signup-btn");

loginForm.noValidate = true;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,20}$/;

function getEmailError(email) {
    if (!email.trim()) {
        return HELPER_DEFAULTS.email;
    }

    if (!EMAIL_PATTERN.test(email)) {
        return "* 올바른 이메일 주소 형식을 입력해주세요. (예: example@adapterz.kr)";
    }

    return null;
}

function getPasswordError(password) {
    if (!password) {
        return HELPER_DEFAULTS.password;
    }

    if (!PASSWORD_PATTERN.test(password)) {
        return "* 비밀번호는 8자 이상, 20자 이하이며, 대문자, 소문자, 숫자, 특수문자를 각각 최소 1개 포함해야 합니다.";
    }

    return null;
}

function getValidationError() {
    return getEmailError(emailInput.value) ?? getPasswordError(passwordInput.value);
}

function updateFormState() {
    const validationError = getValidationError();
    const isValid = !validationError;

    helper.setMessage(validationError);
    loginButton.disabled = !isValid;
    loginButton.classList.toggle("active", isValid);
}

emailInput.addEventListener("input", updateFormState);
passwordInput.addEventListener("input", updateFormState);

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const validationError = getValidationError();

    if (validationError) {
        helper.setMessage(validationError);
        return;
    }

    try {
        const result = await login({
            email: emailInput.value.trim(),
            password: passwordInput.value,
        });
        if (result?.data.id) {
            localStorage.setItem("userId", result.data.id);
        }
        if (result?.data.nickname) {
            localStorage.setItem("nickname", result.data.nickname);
        }
        if (result?.data.profile_image) {
            localStorage.setItem("profileImage", result.data.profile_image);
        }
        if (result?.data.access_token) {
            localStorage.setItem("accessToken", result.data.access_token);
        }
        location.href = "./posts.html";
    } catch (error) {
        helper.setMessage(`* ${getApiErrorMessage(error)}`);
    }
});

goSignupButton.addEventListener("click", () => {
    location.href = "./signin.html";
});

updateFormState();
