// Küçük iyileştirmeler: menü kapatma ve görünür olunca beliren animasyon.
// Sayfa JavaScript olmadan da tamamen okunur ve kullanılabilir.
(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js');

  // Mobil menü: bağlantıya tıklayınca veya Esc ile kapat
  var menu = document.querySelector('details.menu');
  if (menu) {
    menu.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a')) menu.removeAttribute('open');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') menu.removeAttribute('open');
    });
  }

  // Kaydırınca beliren öğeler
  var items = document.querySelectorAll('.reveal');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!('IntersectionObserver' in window) || reduce) {
    items.forEach(function (el) { el.classList.add('in'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) {
        en.target.classList.add('in');
        io.unobserve(en.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  items.forEach(function (el) { io.observe(el); });
})();
