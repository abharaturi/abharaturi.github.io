/* Shared interaction layer: used by both pages.
   Everything here degrades to a plain, fully readable page if JS is off
   or the visitor prefers reduced motion. */
(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Reveal on scroll ------------------------------------------------ */
  var targets = document.querySelectorAll('[data-reveal]');
  if (reduce || !('IntersectionObserver' in window)) {
    for (var i=0;i<targets.length;i++) targets[i].classList.add('shown');
  } else {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (!e.isIntersecting) return;
        var el = e.target;
        var delay = parseInt(el.getAttribute('data-reveal-delay')||'0', 10);
        setTimeout(function(){ el.classList.add('shown'); }, delay);
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    for (var j=0;j<targets.length;j++) io.observe(targets[j]);
  }

  /* ---- Count the stats up once they are on screen ---------------------- */
  var nums = document.querySelectorAll('[data-count]');
  function runCount(el){
    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-count-suffix') || '';
    if (reduce || !target) { el.textContent = (target || el.textContent) + suffix; return; }
    el.textContent = '0';                      /* zero it only now, not in the markup */
    var start = performance.now(), dur = 900;
    function tick(now){
      var p = Math.min(1, (now-start)/dur);
      var eased = 1 - Math.pow(1-p, 3);
      el.textContent = Math.round(target*eased) + (p < 1 ? '' : suffix);
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  if ('IntersectionObserver' in window) {
    var io2 = new IntersectionObserver(function(entries){
      entries.forEach(function(e){ if(e.isIntersecting){ runCount(e.target); io2.unobserve(e.target); } });
    }, { threshold: 0.5 });
    for (var k=0;k<nums.length;k++) io2.observe(nums[k]);
  } else {
    for (var m=0;m<nums.length;m++) runCount(nums[m]);
  }

  /* ---- Mark the section you are reading in the side nav ---------------- */
  var spy = document.querySelectorAll('[data-spy]');
  if (spy.length && 'IntersectionObserver' in window) {
    var links = {};
    spy.forEach(function(a){ links[a.getAttribute('href').slice(1)] = a; });
    var sections = Object.keys(links).map(function(id){ return document.getElementById(id); }).filter(Boolean);
    var io3 = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (!e.isIntersecting) return;
        spy.forEach(function(a){ a.classList.remove('active'); });
        var a = links[e.target.id];
        if (a) a.classList.add('active');
      });
    }, { rootMargin: '-25% 0px -60% 0px' });
    sections.forEach(function(s){ io3.observe(s); });
  }

  /* ---- Back to top ------------------------------------------------------ */
  var top = document.getElementById('toTop');
  if (top) {
    var onScroll = function(){
      top.classList.toggle('show', window.scrollY > 900);
    };
    window.addEventListener('scroll', onScroll, {passive:true});
    onScroll();
    top.addEventListener('click', function(){
      window.scrollTo({ top:0, behavior: reduce ? 'auto' : 'smooth' });
    });
  }
})();
