const menu = document.querySelector('.masthead button');
const navigation = document.getElementById('navigation');
const compact = window.matchMedia('(max-width: 1050px)');

function setMenu(open) {
  menu.hidden = !compact.matches;
  navigation.hidden = compact.matches && !open;
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Close' : 'Menu';
}

menu.addEventListener('click', () => setMenu(navigation.hidden));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && compact.matches && !navigation.hidden) {
    setMenu(false);
    menu.focus();
  }
});
compact.addEventListener('change', () => setMenu(false));
setMenu(false);
