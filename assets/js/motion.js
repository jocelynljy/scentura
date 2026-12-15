/* Scentura motion: photo unveil (native scrolling, no smooth-scroll library) */
(function(){
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var phone = matchMedia('(max-width: 760px)').matches;
  var io = new IntersectionObserver(function(es){
    es.forEach(function(e){ if (e.isIntersecting){ (e.target._img || e.target).classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll('main img:not(.rit-seal):not(.cta-seal):not(.mark)').forEach(function(im){
    if (im.closest('.hero-c')) return;
    im.classList.add('wipe'); var host = im.parentElement; host._img = im; io.observe(host);
  });
})();
