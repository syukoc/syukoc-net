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

(function(){
  // 季節の壁色
  var m=new Date().getMonth()+1;
  var season=(m>=3&&m<=5)?'spring':(m>=6&&m<=8)?'summer':(m>=9&&m<=11)?'autumn':'winter';
  document.documentElement.setAttribute('data-season', season);
  // 開館案内と光の切替
  var guides={dawn:'朝の光で開館しています',morning:'午前の光で開館しています',day:'昼の光で開館しています',dusk:'夕方の光が壁に差し込んでいます',night:'夜の展示、スポットライトでご覧ください'};
  var labels={dawn:'朝の光',morning:'午前の光',day:'昼の光',dusk:'夕の光',night:'夜の展示'};
  function applyGuide(band){
    var g=document.getElementById('openGuide');
    if(g) g.textContent=guides[band]||'ただいま開館しています';
    var note=document.querySelector('.time-note');
    if(note) note.textContent='ただいま、'+(labels[band]||'')+'で展示しています';
    document.querySelectorAll('.light-switch button').forEach(function(b){
      b.setAttribute('aria-pressed', b.getAttribute('data-band')===band?'true':'false');
    });
  }
  var footer=document.querySelector('footer');
  if(footer){
    var sw=document.createElement('div');
    sw.className='light-switch';
    sw.setAttribute('aria-label','館内の光を選ぶ');
    [['day','昼の光'],['dusk','夕の光'],['night','夜の展示']].forEach(function(pair){
      var b=document.createElement('button');
      b.type='button'; b.textContent=pair[1]; b.setAttribute('data-band',pair[0]);
      b.addEventListener('click',function(){
        document.documentElement.setAttribute('data-time',pair[0]);
        applyGuide(pair[0]);
      });
      sw.appendChild(b);
    });
    footer.appendChild(sw);
  }
  applyGuide(document.documentElement.getAttribute('data-time'));
  // 本日の一作 — 日替わり
  var today=document.querySelector('.today');
  if(today){
    var works=[
      ['assets/img/quiet-table.webp','The Quiet Table','静かな食卓 — 1X 掲載作品','暗い光の中、木のテーブルにパンと器を置いた静かな食卓'],
      ['assets/img/braided.webp','Braided Crust in Shadow','影に編まれた crust','編み目の焼き色が際立つパンを、光と影の中で近くから捉えた静物'],
      ['assets/img/canele-bright.webp','Floating Canelé','浮かぶカヌレ','宙に浮かぶカヌレの断面'],
      ['assets/img/strawberries-dream.webp','苺の静物','Strawberries in Soft Light','柔らかな光の中の苺'],
      ['assets/img/warabi.webp','弾けるわらび餅','Warabi Mochi in Motion','水しぶきとともに跳ねるわらび餅'],
      ['assets/img/souffle.webp','スフレチーズケーキ','Soufflé Cheesecake','スフレチーズケーキ'],
      ['assets/img/basque.webp','バスクチーズケーキ','Basque Cheesecake','窓辺の光で撮ったバスクチーズケーキ']
    ];
    var now=new Date();
    var dayNum=Math.floor((now-new Date(now.getFullYear(),0,0))/86400000);
    var w=works[dayNum%works.length];
    var img=today.querySelector('img');
    if(img){ img.src=w[0]; img.alt=w[3]; }
    var t=today.querySelector('.plate .t'); if(t) t.textContent=w[1];
    var sub=today.querySelector('.plate .s'); if(sub) sub.textContent=w[2];
  }
})();
