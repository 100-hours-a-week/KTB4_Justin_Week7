import { initProfileDropdown } from "./components/header.js";
import { requireLogin } from "./components/authGuard.js";
import { updatePassword } from "../apis/userApi.js";
import { getApiErrorMessage } from "./components/apiError.js";

if (!requireLogin()) throw new Error();

initProfileDropdown();

const editPasswordForm = document.querySelector("#edit-password-form");
const passwordInput = document.querySelector("#password");
const passwordConfirmInput = document.querySelector("#password-confirm");
const passwordHelperText = document.querySelector("#password-helper-text");
const passwordConfirmHelperText = document.querySelector("#password-confirm-helper-text");
const submitButton = document.querySelector("#submit-btn");
const toast = document.querySelector("#toast");

function validatePasswordForm() {
    const password = passwordInput.value;
    const passwordConfirm = passwordConfirmInput.value;

    passwordHelperText.textContent = "";
    passwordConfirmHelperText.textContent = "";

    if (!password) {
        submitButton.disabled = true;
        return;
    }

    if (passwordConfirm && password !== passwordConfirm) {
        passwordConfirmHelperText.textContent = "비밀번호가 일치하지 않습니다.";
        submitButton.disabled = true;
        return;
    }

    submitButton.disabled = !passwordConfirm;
}

passwordInput.addEventListener("input", validatePasswordForm);
passwordConfirmInput.addEventListener("input", validatePasswordForm);

editPasswordForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const password = passwordInput.value;
    const passwordConfirm = passwordConfirmInput.value;

    if (password !== passwordConfirm) {
        passwordConfirmHelperText.textContent = "비밀번호가 일치하지 않습니다.";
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
