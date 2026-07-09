export const HELPER_DEFAULTS = {
    email: "* 이메일을 입력해주세요.",
    password: "* 비밀번호를 입력해주세요.",
    passwordCheck: "* 비밀번호를 한번더 입력해주세요.",
    nickname: "* 닉네임을 입력해주세요.",
    profile: "* 프로필 사진을 추가해주세요.",
};

export function createFormHelper(element, defaultText) {
    if (!element || !defaultText) return null;

    element.textContent = defaultText;

    return {
        setDefault() {
            element.textContent = defaultText;
        },
        setMessage(message) {
            element.textContent = message ?? "";
        },
        clear() {
            element.textContent = "";
        },
    };
}
