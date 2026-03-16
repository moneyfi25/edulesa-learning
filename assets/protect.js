
(function () {
  document.querySelectorAll('[contenteditable="true"]').forEach(function (el) {
    el.setAttribute('contenteditable', 'false');
  });
  document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  document.addEventListener('dragstart', function (e) { e.preventDefault(); });
  document.addEventListener('keydown', function (e) {
    var key = (e.key || '').toLowerCase();
    if (e.ctrlKey && ['u', 's', 'p'].includes(key)) e.preventDefault();
    if (key === 'f12') e.preventDefault();
    if (e.ctrlKey && e.shiftKey && ['i', 'j', 'c'].includes(key)) e.preventDefault();
  });
})();
