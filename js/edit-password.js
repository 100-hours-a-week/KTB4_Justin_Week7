import { initProfileDropdown } from "./components/header.js";
import { requireLogin } from "./components/authGuard.js";
import { updatePassword } from "../apis/userApi.js";
import { getApiErrorMessage } from "./components/apiError.js";

requireLogin();

initProfileDropdown();

const editPasswordForm = document.querySelector("#edit-password-form");
const passwordInput = document.querySelector("#password");
const passwordConfirmInput = document.querySelector("#password-confirm");
const passwordHelperText = document.querySelector("#password-helper-text");
const passwordConfirmHelperText = document.querySelector("#password-confirm-helper-text");
const submitButton = document.querySelector("#submit-btn");
const toast = document.querySelector("#toast");

const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,20}$/;

function validatePasswordForm() {
    const password = passwordInput.value;
    const passwordConfirm = passwordConfirmInput.value;

    passwordHelperText.textContent = "";
    passwordConfirmHelperText.textContent = "";

    if (!password) {
        passwordHelperText.textContent = "비밀번호를 입력해주세요.";
        submitButton.disabled = true;
        return false;
    }

    if (!PASSWORD_PATTERN.test(password)) {
        passwordHelperText.textContent =
            "비밀번호는 8자 이상, 20자 이하이며, 대문자, 소문자, 숫자, 특수문자를 각각 최소 1개 포함해야 합니다.";
        submitButton.disabled = true;
        return false;
    }

    if (!passwordConfirm) {
        passwordConfirmHelperText.textContent = "비밀번호를 한 번 더 입력해주세요.";
        submitButton.disabled = true;
        return false;
    }

    if (password !== passwordConfirm) {
        passwordConfirmHelperText.textContent = "비밀번호가 일치하지 않습니다.";
        submitButton.disabled = true;
        return false;
    }

    submitButton.disabled = false;
    return true;
}

passwordInput.addEventListener("input", validatePasswordForm);
passwordConfirmInput.addEventListener("input", validatePasswordForm);

editPasswordForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const password = passwordInput.value;

    if (!validatePasswordForm()) {
        passwordInput.focus();
        return;
    }

    try {
        const userId = Number(localStorage.getItem("userId"));

        const request = {
            new_password: password,
        };

        await updatePassword(userId, request);

        toast.hidden = false;

        setTimeout(() => {
            toast.hidden = true;
        }, 2000);
    } catch (error) {
        alert(getApiErrorMessage(error));
    }
});
