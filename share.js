// Home's Share button: opens the phone's own share sheet, or copies the link where there isn't one.
// Nothing is tracked, and the shared text says nothing about the person sharing.
(function () {
  var box = document.querySelector('.share');
  if (!box) return;
  var button = box.querySelector('button'), said = box.querySelector('[role=status]');
  var link = 'https://letskiki.co.uk/';
  function copy() {
    var show = function () { said.textContent = 'Copy this link: ' + link; };
    if (!navigator.clipboard) return show();
    navigator.clipboard.writeText(link).then(function () { said.textContent = 'Link copied. Paste it wherever you like.'; }, show);
  }
  button.addEventListener('click', function () {
    said.textContent = '';
    if (!navigator.share) return copy();
    navigator.share({ title: 'Let’s Kiki', text: 'Let’s Kiki, a language speaking app', url: link }).catch(function (e) {
      if (e.name !== 'AbortError') copy(); // AbortError: they closed the share sheet
    });
  });
  box.hidden = false;
})();
