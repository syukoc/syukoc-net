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

})();
(function(){
  var header=document.getElementById('header');
  if(header){
    function onScroll(){ header.classList.toggle('scrolled', window.scrollY>40); }
    window.addEventListener('scroll', onScroll, {passive:true}); onScroll();
  }
  // Spotlight: light each work as it enters view
  var works=document.querySelectorAll('.work, .today');
  if('IntersectionObserver' in window && works.length){
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting){ e.target.classList.add('lit'); io.unobserve(e.target); }
      });
    }, {threshold:.35});
    works.forEach(function(w){ io.observe(w); });
  } else {
    works.forEach(function(w){ w.classList.add('lit'); });
  }
})();
