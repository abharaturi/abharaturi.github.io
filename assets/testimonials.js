/* ---------------------------------------------------------------------------
   Testimonials.

   Source: a Google Sheet tab that contains ONLY approved entries, published
   to the web as CSV. Nothing unapproved is ever fetched, because nothing
   unapproved is in the published tab.

   Set the two URLs below once and this starts working. Until then the
   section stays hidden, so a half-configured site never shows a broken box.
   See README.md -> "Feedback and testimonials" for the setup.
--------------------------------------------------------------------------- */
var TESTIMONIALS_CONFIG = {
  // Google Sheet -> File -> Share -> Publish to web -> the "Approved" tab, CSV
  sheetCsvUrl: "https://docs.google.com/spreadsheets/d/e/2PACX-1vSClpxlyrAUw8db5iJMq5CrMZz08rizyGYTQ9F80Hzyke8CHg-5gsCpx_mqSob4nkdgVxUbIlEQMcR3/pub?gid=1441120358&single=true&output=csv",
  // The public link to your Google Form
  formUrl: "https://docs.google.com/forms/d/e/1FAIpQLSfVv8yXSLWcTZ7gXlkBRIYvbP-4x-DTHIuQlZb82nNFBPQppg/viewform"
};

(function(){
  var section = document.getElementById('testimonials');
  var cta     = document.getElementById('feedbackCta');
  var railLink = document.querySelector('.rail a[href="#testimonials"]');

  /* Hide the nav entry until there is something to navigate to. */
  function reveal(){
    section.hidden = false;
    if (railLink) railLink.hidden = false;
  }
  if (railLink) railLink.hidden = true;
  if (!section) return;

  /* The form link can work on its own, before any testimonial exists.
     With no form configured the whole block goes, so there is no empty gap. */
  var ctaSection = document.getElementById('feedback');
  if (cta && TESTIMONIALS_CONFIG.formUrl) {
    cta.querySelector('a').href = TESTIMONIALS_CONFIG.formUrl;
    cta.hidden = false;
  } else if (ctaSection) {
    ctaSection.hidden = true;
  }

  if (!TESTIMONIALS_CONFIG.sheetCsvUrl) return;

  /* A real CSV parser: messages will contain commas, quotes and line breaks. */
  function parseCsv(text){
    var rows=[], row=[], field='', inQuotes=false, i=0;
    while (i < text.length){
      var ch = text[i];
      if (inQuotes){
        if (ch === '"'){
          if (text[i+1] === '"'){ field += '"'; i += 2; continue; }
          inQuotes = false; i++; continue;
        }
        field += ch; i++; continue;
      }
      if (ch === '"'){ inQuotes = true; i++; continue; }
      if (ch === ','){ row.push(field); field=''; i++; continue; }
      if (ch === '\r'){ i++; continue; }
      if (ch === '\n'){ row.push(field); rows.push(row); row=[]; field=''; i++; continue; }
      field += ch; i++;
    }
    if (field.length || row.length){ row.push(field); rows.push(row); }
    return rows.filter(function(r){ return r.some(function(c){ return c.trim() !== ''; }); });
  }

  function pick(headers, names){
    for (var n=0;n<names.length;n++){
      for (var h=0;h<headers.length;h++){
        if (headers[h].trim().toLowerCase().indexOf(names[n]) > -1) return h;
      }
    }
    return -1;
  }

  function esc(s){
    return String(s).replace(/[&<>"']/g, function(c){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }

  fetch(TESTIMONIALS_CONFIG.sheetCsvUrl, { cache: 'no-store' })
    .then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.text(); })
    .then(function(text){
      var rows = parseCsv(text);
      if (rows.length < 2) return;                 // headers only, nothing approved yet

      var headers = rows[0];
      var iName = pick(headers, ['name']);
      var iRole = pick(headers, ['role','school','position','title']);
      var iMsg  = pick(headers, ['message','feedback','comment','testimonial']);
      if (iMsg === -1) return;                     // sheet is not in the expected shape

      var items = rows.slice(1).map(function(r){
        return {
          name: iName > -1 ? (r[iName]||'').trim() : '',
          role: iRole > -1 ? (r[iRole]||'').trim() : '',
          msg:  (r[iMsg]||'').trim()
        };
      }).filter(function(t){
        /* An empty FILTER emits #N/A; never render a spreadsheet error as a quote. */
        if (!t.msg) return false;
        return !/^#(N\/A|REF!|VALUE!|ERROR!|NAME\?|DIV\/0!)$/i.test(t.msg.trim());
      });

      if (!items.length) return;

      var list = document.getElementById('testimonialList');
      list.innerHTML = items.map(function(t){
        return '<figure class="quote" data-reveal>'+
          '<blockquote>'+esc(t.msg)+'</blockquote>'+
          (t.name ? '<figcaption><b>'+esc(t.name)+'</b>'+
             (t.role ? '<span>'+esc(t.role)+'</span>' : '')+'</figcaption>' : '')+
        '</figure>';
      }).join('');

      reveal();

      /* These cards arrived after ui.js ran, so reveal them here. */
      var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var cards = list.querySelectorAll('[data-reveal]');
      if (reduce || !('IntersectionObserver' in window)){
        cards.forEach(function(c){ c.classList.add('shown'); });
      } else {
        var io = new IntersectionObserver(function(es){
          es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('shown'); io.unobserve(e.target); } });
        }, { threshold: 0.1 });
        cards.forEach(function(c){ io.observe(c); });
      }
    })
    .catch(function(err){
      /* Stay hidden and say so only in the console — never show the visitor a broken box. */
      if (window.console) console.warn('Testimonials not loaded:', err.message);
    });
})();
