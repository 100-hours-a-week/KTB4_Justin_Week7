import { getUser } from "../../apis/userApi.js";

const DEFAULT_PROFILE_IMAGE = "../assets/default-profile.png";

export function setHeaderProfileImage(url) {
  const img = document.querySelector("#header-profile-image");
  if (!img) return;

  img.src = url || DEFAULT_PROFILE_IMAGE;
}

async function initHeaderProfileImage() {
  if (!localStorage.getItem("userId")) return;

  const saved = localStorage.getItem("profileImage");
  if (saved) {
    setHeaderProfileImage(saved);
    return;
  }

  const userId = localStorage.getItem("userId");
  const response = await getUser(userId);
  const profileImage = response.data.profile_image;

  if (profileImage) {
    localStorage.setItem("profileImage", profileImage);
    setHeaderProfileImage(profileImage);
  }
}

function initHeaderNickname() {
  const nickname = document.querySelector("#header-nickname");
  if (!nickname) return;

  nickname.textContent = localStorage.getItem("nickname") || "";
}

export function initHeaderHome() {
  const title = document.querySelector(".header-title");
  if (!title) return;

  title.classList.add("header-home-link");
  title.addEventListener("click", (event) => {
    event.preventDefault();
    location.href = "./posts.html";
  });
}

export function initProfileDropdown() {
  initHeaderHome();

  const profileButton = document.querySelector("#profile-menu-btn, #profile-btn");
  const dropdown = document.querySelector("#profile-dropdown");
  const logoutButton = document.querySelector("#logout-btn");

  if (!profileButton || !dropdown) return;

  if (!localStorage.getItem("userId")) {
    profileButton.hidden = true;
    dropdown.classList.remove("open");

    const loginLink = document.createElement("a");
    loginLink.className = "header-login-link";
    loginLink.href = "./login.html";
    loginLink.textContent = "로그인하기";
    profileButton.parentElement.appendChild(loginLink);
    return;
  }

  initHeaderProfileImage();
  initHeaderNickname();

  profileButton.addEventListener("click", (event) => {
    event.stopPropagation();
    dropdown.classList.toggle("open");
    profileButton.setAttribute("aria-expanded", String(dropdown.classList.contains("open")));
  });

  document.addEventListener("click", () => {
    dropdown.classList.remove("open");
    profileButton.setAttribute("aria-expanded", "false");
  });

  dropdown.addEventListener("click", (event) => {
    event.stopPropagation();
  });

  if (logoutButton) {
    logoutButton.addEventListener("click", () => {
      localStorage.removeItem("userId");
      localStorage.removeItem("nickname");
      localStorage.removeItem("profileImage");
      localStorage.removeItem("accessToken");
      location.href = "./posts.html";
    });
  }
}
