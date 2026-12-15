/* Scentura motion: smooth scroll (desktop) + photo unveil */
(function(){
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var phone = matchMedia('(max-width: 760px)').matches;
  if (!phone && window.Lenis) {
    var lenis = new Lenis({ lerp: 0.09, smoothWheel: true }); window.__lenis = lenis;
    (function raf(t){ lenis.raf(t); requestAnimationFrame(raf); })(0);
    document.querySelectorAll('a[href^="#"]').forEach(function(a){
      a.addEventListener('click', function(ev){
        var id = a.getAttribute('href'); if (id.length < 2) return;
        var el = document.querySelector(id); if (!el) return;
        ev.preventDefault(); lenis.scrollTo(el, { offset: -80 });
      });
    });
  }
  var io = new IntersectionObserver(function(es){
    es.forEach(function(e){ if (e.isIntersecting){ (e.target._img || e.target).classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll('main img:not(.rit-seal):not(.cta-seal):not(.mark)').forEach(function(im){
    if (im.closest('.hero-c')) return;
    im.classList.add('wipe'); var host = im.parentElement; host._img = im; io.observe(host);
  });
})();
