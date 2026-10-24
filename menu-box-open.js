const menuButton = document.querySelector('.menu-button');
const menuBox = document.querySelector('.menu-box');
menuButton.addEventListener('click', () => {
  menuButton.classList.toggle('is-active');
  menuBox.classList.toggle('is-active');
  const isOpen = menuButton.classList.contains('is-active');
  menuButton.setAttribute('aria-expanded', isOpen);
});
