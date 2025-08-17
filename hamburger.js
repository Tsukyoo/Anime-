document.addEventListener("DOMContentLoaded", () => {
  const hamburger = document.querySelector(".hamburger");
  const mobileMenu = document.getElementById("mobile-menu");
  const closeMenu = document.getElementById("close-menu");

  // ✅ Ouvre le menu
  hamburger.addEventListener("click", () => {
    mobileMenu.classList.add("active");
  });

  // ❌ Ferme le menu (croix)
  closeMenu.addEventListener("click", () => {
    mobileMenu.classList.remove("active");
  });
});
