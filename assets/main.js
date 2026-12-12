(function(){
  // 光の美術館 — 訪問した時刻で館内の光が変わる
  var h=new Date().getHours();
  var q=new URLSearchParams(location.search).get('time');
  var forced={dawn:6,morning:9,day:13,dusk:17,night:21}[q];
  if(forced!==undefined) h=forced;
  var band, label;
  if(h>=5 && h<8){ band='dawn'; label='朝の光'; }
  else if(h>=8 && h<11){ band='morning'; label='午前の光'; }
  else if(h>=11 && h<16){ band='day'; label='昼の光'; }
  else if(h>=16 && h<19){ band='dusk'; label='夕の光'; }
  else { band='night'; label='夜の展示'; }
  document.documentElement.setAttribute('data-time', band);
  var footer=document.querySelector('footer');
  if(footer){
    var note=document.createElement('p');
    note.className='time-note';
    note.textContent='ただいま、'+label+'で展示しています';
    footer.appendChild(note);
  }
  // 夜のスポットライトは見ている場所（ポインタ／タッチ）を追う
  var ticking=false;
  function spot(x,y){
    if(ticking) return; ticking=true;
    requestAnimationFrame(function(){
      document.documentElement.style.setProperty('--spot-x', x+'px');
      document.documentElement.style.setProperty('--spot-y', y+'px');
      ticking=false;
    });
  }
  window.addEventListener('pointermove', function(e){ spot(e.clientX, e.clientY); }, {passive:true});
  window.addEventListener('touchmove', function(e){ var t=e.touches[0]; if(t) spot(t.clientX, t.clientY); }, {passive:true});


  var header=document.getElementById('header');
  if(header){
    function onScroll(){ header.classList.toggle('scrolled', window.scrollY>40); }
    window.addEventListener('scroll', onScroll, {passive:true}); onScroll();
  }

  // Works filters
  var chips=document.querySelectorAll('.chip');
  var cards=document.querySelectorAll('.card');
  chips.forEach(function(chip){
    chip.addEventListener('click', function(){
      chips.forEach(function(c){ c.setAttribute('aria-pressed','false'); });
      chip.setAttribute('aria-pressed','true');
      var f=chip.getAttribute('data-filter');
      cards.forEach(function(card){
        var cats=(card.getAttribute('data-cat')||'').split(' ');
        var show=(f==='all' || cats.indexOf(f)>-1);
        card.style.display=show?'':'none';
      });
    });
  });

  // Lightbox
  var lb=document.getElementById('lightbox');
  if(lb){
    var lbImg=document.getElementById('lbImg'), lbCap=document.getElementById('lbCap'), closeBtn=document.getElementById('closeBtn');
    function openLb(card){
      var img=card.querySelector('img');
      var title=card.querySelector('.title') ? card.querySelector('.title').textContent : '';
      var en=card.querySelector('.en-name') ? card.querySelector('.en-name').textContent : '';
      lbImg.src=img.src; lbImg.alt=img.alt;
      lbCap.innerHTML='';
      lbCap.appendChild(document.createTextNode(title));
      var s=document.createElement('small'); s.textContent=en; lbCap.appendChild(s);
      lb.classList.add('open'); document.body.style.overflow='hidden'; closeBtn.focus();
    }
    function closeLb(){ lb.classList.remove('open'); document.body.style.overflow=''; }
    cards.forEach(function(card){
      card.addEventListener('click', function(){ openLb(card); });
      card.addEventListener('keydown', function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); openLb(card); } });
    });
    closeBtn.addEventListener('click', closeLb);
    lb.addEventListener('click', function(e){ if(e.target===lb) closeLb(); });
    document.addEventListener('keydown', function(e){ if(e.key==='Escape') closeLb(); });
  }
})();
