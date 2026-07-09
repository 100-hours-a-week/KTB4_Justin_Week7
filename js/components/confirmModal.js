const DEFAULT_DESCRIPTION = "삭제한 내용은 복구 할 수 없습니다.";

let modal = null;
let titleElement = null;
let descElement = null;
let cancelButton = null;
let confirmButton = null;
let onConfirm = null;
let scrollLockPaddingRight = "";

function getScrollbarWidth() {
    return window.innerWidth - document.documentElement.clientWidth;
}

function lockBodyScroll() {
    scrollLockPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = getScrollbarWidth();

    if (scrollbarWidth > 0) {
        document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    document.body.style.overflow = "hidden";
}

function unlockBodyScroll() {
    document.body.style.overflow = "";
    document.body.style.paddingRight = scrollLockPaddingRight;
    scrollLockPaddingRight = "";
}

function ensureModal() {
    if (modal) return;

    modal = document.createElement("div");
    modal.id = "confirm-modal";
    modal.className = "confirm-modal";
    modal.hidden = true;
    modal.innerHTML = `
        <div class="confirm-modal__box" role="dialog" aria-modal="true">
            <h2 class="confirm-modal__title"></h2>
            <p class="confirm-modal__desc"></p>
            <div class="confirm-modal__actions">
                <button type="button" class="confirm-modal__cancel">취소</button>
                <button type="button" class="confirm-modal__confirm">확인</button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    titleElement = modal.querySelector(".confirm-modal__title");
    descElement = modal.querySelector(".confirm-modal__desc");
    cancelButton = modal.querySelector(".confirm-modal__cancel");
    confirmButton = modal.querySelector(".confirm-modal__confirm");

    cancelButton.addEventListener("click", closeConfirmModal);
    confirmButton.addEventListener("click", () => {
        const callback = onConfirm;
        closeConfirmModal();
        callback?.();
    });

    modal.addEventListener("click", (event) => {
        if (event.target === modal) {
            closeConfirmModal();
        }
    });
}

function handleKeydown(event) {
    if (event.key === "Escape") {
        closeConfirmModal();
    }
}
export function openConfirmModal({ title, description = DEFAULT_DESCRIPTION, onConfirm: confirmCallback }) {
    ensureModal();

    titleElement.textContent = title;
    descElement.textContent = description;
    onConfirm = confirmCallback;

    modal.hidden = false;
    lockBodyScroll();
confirmButton.focus();

    document.addEventListener("keydown", handleKeydown);

}

export function closeConfirmModal() {
    if (!modal) return;

    modal.hidden = true;
    unlockBodyScroll();
    onConfirm = null;

    document.removeEventListener("keydown", handleKeydown);

}
