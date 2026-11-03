const menuButton = document.querySelector('.menu-button');
const menuBox = document.querySelector('.menu-box');

if (menuButton && menuBox) {
  menuButton.addEventListener('click', () => {
    menuButton.classList.toggle('is-active');
    menuBox.classList.toggle('is-active');
    const isOpen = menuButton.classList.contains('is-active');
    menuButton.setAttribute('aria-expanded', String(isOpen));
    menuButton.setAttribute(
      'aria-label',
      isOpen ? 'Закрыть меню' : 'Открыть меню'
    );
  });
}
