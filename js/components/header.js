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

export function initHeaderHome() {
  const title = document.querySelector(".header-title");
  if (!title || !localStorage.getItem("userId")) return;

  title.classList.add("header-home-link");
  title.addEventListener("click", () => {
    location.href = "./posts.html";
  });
}

export function initProfileDropdown() {
  initHeaderHome();
  initHeaderProfileImage();

  const profileButton = document.querySelector("#profile-menu-btn, #profile-btn");
  const dropdown = document.querySelector("#profile-dropdown");
  const logoutButton = document.querySelector("#logout-btn");

  if (!profileButton || !dropdown) return;

  profileButton.addEventListener("click", (event) => {
    event.stopPropagation();
    dropdown.classList.toggle("open");
  });

  document.addEventListener("click", () => {
    dropdown.classList.remove("open");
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
      location.href = "./login.html";
    });
  }
}