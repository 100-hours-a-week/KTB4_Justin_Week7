export function requireLogin() {
    if (!localStorage.getItem("accessToken")) {
        alert("로그인이 필요합니다.");
        location.href = "./login.html";
        return false;
    }
    return true;
}
    