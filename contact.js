// The contact form sends to our own form service (lets-kiki-android tools/contact-relay), which emails
// it to help@letskiki.co.uk. Its address is in contact-form.json; while that is blank, or without this
// file, the page shows the email address only. If sending fails, the message stays and email is offered.
(function () {
  var form = document.querySelector('.contact-form');
  if (!form || !window.fetch) return;
  var f = form.elements, send = form.querySelector('[type=submit]'), said = form.querySelector('[role=status]');
  var instead = form.querySelector('.instead'), byEmail = instead.querySelector('a'), copy = instead.querySelector('button');
  var order = form.querySelector('.order'), thanks = document.querySelector('.contact-thanks');
  var opened = Date.now(), last = '', id = '', sending = false;

  function message() {
    var refund = f.topic.value === 'Billing or refunds';
    return { source: 'website', topic: f.topic.value, name: f.name.value.trim(), email: f.email.value.trim(),
      orderId: refund ? f.orderId.value.trim() : '', message: f.message.value.trim(), leaveEmpty: f.leaveEmpty.value };
  }
  function asText(m) {
    return m.message + '\n\n' + (m.name ? 'Name: ' + m.name + '\n' : '') + (m.orderId ? 'Google Play order: ' + m.orderId + '\n' : '') + 'Reply to: ' + m.email;
  }
  function showOrder() { order.hidden = f.topic.value !== 'Billing or refunds'; }
  function newId() { return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2); }

  function failed() {
    var m = message();
    said.textContent = 'We couldn’t send that just now. Your message is still here. Try again in a moment, or email it to us instead.';
    byEmail.href = 'mailto:help@letskiki.co.uk?subject=' + encodeURIComponent('Let’s Kiki: ' + m.topic) + '&body=' + encodeURIComponent(asText(m));
    copy.textContent = 'Copy my message';
    instead.hidden = false;
  }

  function start(endpoint) {
    var wanted = new URLSearchParams(location.search).get('about');
    if (wanted === 'refund') f.topic.value = 'Billing or refunds';
    if (wanted === 'data') f.topic.value = 'Privacy and your data';
    showOrder();
    f.topic.addEventListener('change', showOrder);
    copy.addEventListener('click', function () {
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(asText(message())).then(function () { copy.textContent = 'Copied'; }, function () {});
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (sending) return;
      var m = message();
      if (!m.message) { said.textContent = 'Tell us a little about it.'; f.message.focus(); return; }
      // The same words again are a retry, so a message that did arrive isn't delivered twice.
      if (JSON.stringify(m) !== last) { last = JSON.stringify(m); id = newId(); }
      m.id = id;
      m.seconds = Math.round((Date.now() - opened) / 1000);
      sending = true; send.disabled = true; send.textContent = 'Sending…'; said.textContent = ''; instead.hidden = true;
      var stop = new AbortController(), timer = setTimeout(function () { stop.abort(); }, 40000);
      // Plain text, because Google's service can't answer the extra check browsers make for JSON.
      fetch(endpoint, { method: 'POST', body: JSON.stringify(m), headers: { 'Content-Type': 'text/plain;charset=utf-8' }, credentials: 'omit', signal: stop.signal })
        .then(function (r) { return r.json(); })
        .then(function (answer) {
          if (!answer.ok) throw new Error(answer.error);
          form.hidden = true; thanks.hidden = false; thanks.focus();
        })
        .catch(function (e) {
          if (e.message !== 'email') return failed();
          said.textContent = 'That email doesn’t look quite right.'; f.email.focus();
        })
        .then(function () { clearTimeout(timer); sending = false; send.disabled = false; send.textContent = 'Send'; });
    });
    form.hidden = false;
  }

  fetch('/contact-form.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (s) {
    if (/^https:\/\/script\.google\.com\/.+\/exec$/.test(s.website || '')) start(s.website);
  }).catch(function () {});
})();
