(function(){
  var grid=document.getElementById('grid'), pills=document.getElementById('pills'),
      empty=document.getElementById('empty'), search=document.getElementById('searchInput'),
      sectionTitle=document.getElementById('sectionTitle'), sectionCount=document.getElementById('sectionCount');
  var lb=document.getElementById('lightbox'), lbImg=document.getElementById('lbImg'),
      lbCat=document.getElementById('lbCat'), lbTitle=document.getElementById('lbTitle'),
      lbDesc=document.getElementById('lbDesc'), lbCount=document.getElementById('lbCount');
  /* Newest first: anything carrying an `added` date floats to the top, most recent
     leading. Everything undated keeps its catalogue order below. Add a dated entry
     anywhere in works.js and it lands at the front of the gallery. */
  var CATALOGUE = WORKS.slice().sort(function(a,b){
    if (a.added && b.added) return a.added < b.added ? 1 : (a.added > b.added ? -1 : 0);
    if (a.added) return -1;
    if (b.added) return 1;
    return 0;
  });

  var active='all', query='', view=CATALOGUE.slice(), order=CATALOGUE.slice(), idx=0, lastCols=0;
  var PAGE=30, shown=PAGE;   /* render in pages: every card at once makes a phone page ~78,000px tall */
  var moreWrap=document.getElementById('moreWrap'), moreBtn=document.getElementById('moreBtn'),
      moreCount=document.getElementById('moreCount');

  document.getElementById('statWorks').setAttribute('data-count', WORKS.length);

  function catLabel(c){ return (CATEGORIES.find(function(x){return x.id===c})||{}).label||c; }

  function buildPills(){
    var counts={}; WORKS.forEach(function(w){counts[w.cat]=(counts[w.cat]||0)+1});
    var list=[{id:'all',label:'All Works',n:WORKS.length}].concat(
      CATEGORIES.map(function(c){return {id:c.id,label:c.label,n:counts[c.id]||0}}).filter(function(c){return c.n>0}));
    pills.innerHTML='';
    list.forEach(function(c){
      var b=document.createElement('button');
      b.type='button'; b.className='pill'+(c.id===active?' active':'');
      b.setAttribute('role','tab'); b.setAttribute('aria-selected',c.id===active);
      b.innerHTML=c.label+' <small>'+c.n+'</small>';
      b.addEventListener('click',function(){active=c.id;buildPills();render();markDisciplines()});
      pills.appendChild(b);
    });
  }

  /* Derive columns from the grid's own width, not window.innerWidth: the container is what
     actually constrains the cards, and it stays correct under zoom and device emulation. */
  function colCount(){
    var avail=grid.clientWidth||document.documentElement.clientWidth;
    return Math.max(1, Math.min(4, Math.floor(avail/290)));
  }

  function card(w,i,forPrint){
    var el=document.createElement('button');
    el.type='button'; el.className='item'; el.setAttribute('aria-label','View '+w.title);
    var load = forPrint ? 'eager' : 'lazy';
    /* Works added in the last 90 days carry a marker; it disappears by itself. */
    var recent = w.added && (Date.now() - new Date(w.added).getTime()) < 90*24*60*60*1000;
    el.innerHTML='<div class="frame" style="aspect-ratio:'+w.w+'/'+w.h+'">'+
      '<img loading="'+load+'" width="'+w.w+'" height="'+w.h+'" src="images/'+w.id+'.jpg" alt="'+
      w.title.replace(/"/g,'&quot;')+'">'+
      (recent ? '<span class="recent">New</span>' : '')+'</div>'+
      '<div class="meta"><span class="tag">'+catLabel(w.cat)+'</span><h3>'+w.title+'</h3><p>'+w.desc+'</p></div>';
    el.addEventListener('click',function(){open(i)});
    return el;
  }

  /* Place items into the shortest column, in order, so reading order runs left to right. */
  function layout(){
    var n=colCount(); lastCols=n;
    grid.innerHTML='';
    var cols=[], heights=[];
    for(var c=0;c<n;c++){
      var d=document.createElement('div'); d.className='col';
      grid.appendChild(d); cols.push(d); heights.push(0);
    }
    var gap=parseFloat(getComputedStyle(grid).columnGap)||22;
    var colW=(grid.clientWidth-gap*(n-1))/n;
    var caption=grid.clientWidth<760?116:132;       /* caption block is shorter on small screens */
    view.slice(0,shown).forEach(function(w,i){
      var shortest=0;
      for(var c=1;c<n;c++){ if(heights[c]<heights[shortest]-0.5) shortest=c; }
      cols[shortest].appendChild(card(w,i));
      heights[shortest]+= colW*(w.h/w.w) + caption + gap;
    });
    var left=view.length-shown;
    moreWrap.style.display = left>0 ? 'flex' : 'none';
    moreCount.textContent = left>0 ? '('+left+' more)' : '';
  }

  function render(){
    var q=query.trim().toLowerCase();
    view=order.filter(function(w){
      if(active!=='all' && w.cat!==active) return false;
      if(!q) return true;
      return (w.title+' '+w.desc+' '+catLabel(w.cat)+' '+w.collection).toLowerCase().indexOf(q)>-1;
    });
    shown=PAGE;
    layout();
    empty.style.display=view.length?'none':'block';
    sectionTitle.textContent = active==='all' ? 'Selected Works' : catLabel(active);
    sectionCount.textContent = view.length+(view.length===1?' work':' works')+(q?' matching “'+query.trim()+'”':'');
  }

  /* Only rebuild when the column count actually changes, so a resize never jumps the scroll position. */
  var rt;
  window.addEventListener('resize',function(){
    clearTimeout(rt);
    rt=setTimeout(function(){
      if(colCount()===lastCols) return;
      var y=window.scrollY; layout(); window.scrollTo(0,y);
    },160);
  });
  window.addEventListener('beforeprint',function(){
    grid.innerHTML='';
    view.forEach(function(w,i){ grid.appendChild(card(w,i,true)); });
  });
  window.addEventListener('afterprint',layout);

  function open(i){
    idx=i; var w=view[idx]; if(!w) return;
    lbImg.src='images/'+w.id+'.jpg'; lbImg.alt=w.title;
    lbCat.textContent=catLabel(w.cat); lbTitle.textContent=w.title; lbDesc.textContent=w.desc;
    lbCount.textContent=(idx+1)+' / '+view.length;
    lb.classList.add('open'); document.body.style.overflow='hidden';
  }
  function close(){ lb.classList.remove('open'); document.body.style.overflow=''; }
  function step(d){ if(!view.length) return; idx=(idx+d+view.length)%view.length; open(idx); }

  document.getElementById('lbClose').addEventListener('click',close);
  document.getElementById('lbPrev').addEventListener('click',function(e){e.stopPropagation();step(-1)});
  document.getElementById('lbNext').addEventListener('click',function(e){e.stopPropagation();step(1)});
  lb.addEventListener('click',function(e){ if(e.target===lb||e.target.classList.contains('lb-stage')) close(); });
  document.addEventListener('keydown',function(e){
    if(!lb.classList.contains('open')) return;
    if(e.key==='Escape') close();
    else if(e.key==='ArrowLeft') step(-1);
    else if(e.key==='ArrowRight') step(1);
  });

  /* Swipe left/right through the lightbox on a touchscreen. */
  var tx=0, ty=0;
  var stage=document.querySelector('.lb-stage');
  stage.addEventListener('touchstart',function(e){
    tx=e.changedTouches[0].clientX; ty=e.changedTouches[0].clientY;
  },{passive:true});
  stage.addEventListener('touchend',function(e){
    var dx=e.changedTouches[0].clientX-tx, dy=e.changedTouches[0].clientY-ty;
    if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.5) step(dx<0?1:-1);
  },{passive:true});

  moreBtn.addEventListener('click',function(){
    var y=window.scrollY;
    shown+=PAGE; layout(); window.scrollTo(0,y);
  });

  search.addEventListener('input',function(){query=this.value;render()});
  var printed=false;
  window.addEventListener('afterprint',function(){ printed=true; });
  function alertFallback(){
    var n=document.createElement('div');
    n.style.cssText='position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:200;'+
      'background:#1F1F1F;color:#fff;padding:12px 18px;border-radius:10px;font-size:13.5px;'+
      'box-shadow:0 10px 30px rgba(0,0,0,.3)';
    n.textContent='This viewer blocks printing — press Ctrl+P (Cmd+P on Mac) to save as PDF.';
    document.body.appendChild(n);
    setTimeout(function(){ n.remove(); }, 5000);
  }
  document.getElementById('printBtn').addEventListener('click',function(){
    grid.innerHTML='';
    view.forEach(function(w,i){ grid.appendChild(card(w,i,true)); });
    var imgs=[].slice.call(grid.querySelectorAll('img'));
    Promise.all(imgs.map(function(im){
      return im.complete ? Promise.resolve() : new Promise(function(res){ im.onload=im.onerror=res; });
    })).then(function(){
      try{
        window.print();
      }catch(err){
        layout();
        alertFallback();
      }
      /* Some embedded viewers ignore window.print() silently rather than throwing. */
      setTimeout(function(){ if(!printed) { layout(); } }, 1500);
    });
  });
  document.getElementById('shuffleBtn').addEventListener('click',function(){
    for(var i=order.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=order[i];order[i]=order[j];order[j]=t;}
    render();
  });

  /* ---- Browse by discipline: one card per category, jumps the filter ---- */
  var discGrid=document.getElementById('discGrid');
  function buildDisciplines(){
    if(!discGrid) return;
    discGrid.innerHTML='';
    CATEGORIES.forEach(function(c){
      var inCat=WORKS.filter(function(w){return w.cat===c.id});
      if(!inCat.length) return;
      /* representative image: the widest piece reads best in a 4:3 card */
      var pick=inCat.slice().sort(function(a,b){return (b.w/b.h)-(a.w/a.h)})[0];
      var b=document.createElement('button');
      b.type='button'; b.className='disc'; b.setAttribute('data-cat',c.id);
      b.setAttribute('aria-label','Show '+c.label+', '+inCat.length+' works');
      b.innerHTML='<img loading="lazy" src="images/'+pick.id+'.jpg" alt="">'+
        '<span class="veil"></span><span class="txt"><b>'+c.label+'</b>'+
        '<span>'+inCat.length+' works</span></span>';
      b.addEventListener('click',function(){
        active=c.id; query=''; search.value='';
        buildPills(); render(); markDisciplines();
        document.getElementById('works').scrollIntoView({block:'start'});
      });
      discGrid.appendChild(b);
    });
    markDisciplines();
  }
  function markDisciplines(){
    if(!discGrid) return;
    [].forEach.call(discGrid.children,function(b){
      b.classList.toggle('on', b.getAttribute('data-cat')===active);
    });
  }

  buildPills(); buildDisciplines(); render();
})();
