// The menu opens and closes without this file. This closes it after a tap on a link or on Escape,
// and stops the hidden page behind it from scrolling or being reached by keyboard and screen readers.
(function () {
  var menu = document.querySelector('.menu');
  if (!menu) return;
  var behind = document.querySelectorAll('main, footer, header .brand');
  menu.addEventListener('toggle', function () {
    document.documentElement.classList.toggle('menu-open', menu.open);
    behind.forEach(function (el) { el.inert = menu.open; });
  });
  menu.addEventListener('click', function (e) {
    if (e.target.closest('a')) menu.open = false;
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); }
  });
})();
