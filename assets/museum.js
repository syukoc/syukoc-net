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
    if(g){
      var q=new URLSearchParams(location.search).get('time');
      var shown={dawn:'06:40',morning:'09:40',day:'13:40',dusk:'17:40',night:'21:40'}[q];
      if(!shown){
        var now=new Date();
        shown=('0'+now.getHours()).slice(-2)+':'+('0'+now.getMinutes()).slice(-2);
      }
      g.textContent=shown+'　'+(guides[band]||'ただいま開館しています');
    }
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
    if(img){
      var widths={'quiet-table':1206,'braided':1206,'canele-bright':1206,'strawberries-dream':1206,'warabi':1206,'souffle':848,'basque':1206};
      var base=w[0].replace('assets/img/','').replace('.webp','');
      img.src=w[0]; img.alt=w[3];
      if(widths[base]){
        img.srcset='assets/img/'+base+'-700.webp 700w, '+w[0]+' '+widths[base]+'w';
        img.sizes='(max-width:900px) 86vw, 340px';
      }
    }
    var t=today.querySelector('.plate .t'); if(t) t.textContent=w[1];
    var sub=today.querySelector('.plate .s'); if(sub) sub.textContent=w[2];
  }
})();

(function(){
  // スクロールで壁の明暗が移ろう（壁だけ。作品には被せない）
  var glow=document.createElement('div');
  glow.className='wall-glow';
  glow.setAttribute('aria-hidden','true');
  document.body.appendChild(glow);
  // 光はゆっくり壁を渡る（スクロール位置へ滑らかに追従。壁だけ、作品には被せない）
  var target=0, current=0, raf=null;
  var reduced=window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function measure(){
    var max=document.documentElement.scrollHeight-window.innerHeight;
    target=max>0?Math.min(1,Math.max(0,window.scrollY/max)):0;
  }
  function paint(){
    var p=current;
    var x=10+p*80, y=6+p*60, a=0.06+Math.sin(p*Math.PI)*0.12;
    var x2=88-p*72, a2=0.03+Math.sin(p*Math.PI)*0.05;
    glow.style.background=
      'radial-gradient(ellipse 75% 55% at '+x+'% '+y+'%, rgba(255,226,180,'+a.toFixed(3)+'), transparent 68%),'+
      'radial-gradient(ellipse 60% 45% at '+x2+'% '+(y+18)+'%, rgba(255,238,210,'+a2.toFixed(3)+'), transparent 70%)';
  }
  function step(){
    current+=(target-current)*0.045;
    if(Math.abs(target-current)<0.0005){ current=target; paint(); raf=null; return; }
    paint(); raf=requestAnimationFrame(step);
  }
  function kick(){ measure(); if(reduced){ current=target; paint(); return; } if(!raf) raf=requestAnimationFrame(step); }
  window.addEventListener('scroll',kick,{passive:true});
  window.addEventListener('resize',kick,{passive:true});
  measure(); current=target; paint();
  // 館内の音 — 任意のトグル。自動再生はしない
  var footer=document.querySelector('footer');
  if(!footer) return;
  var wrap=document.createElement('div');
  wrap.className='sound-toggle';
  var btn=document.createElement('button');
  btn.type='button';
  btn.textContent='館内の音を聞く';
  btn.setAttribute('aria-pressed','false');
  wrap.appendChild(btn);
  footer.appendChild(wrap);
  var ctx=null, master=null, tickTimer=null;
  function startSound(){
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    master=ctx.createGain(); master.gain.value=0.0; master.connect(ctx.destination);
    // 静かな館内の空気（低く柔らかいノイズ）
    var len=ctx.sampleRate*2, buf=ctx.createBuffer(1,len,ctx.sampleRate), d=buf.getChannelData(0), last=0;
    for(var i=0;i<len;i++){ var white=Math.random()*2-1; last=(last+0.02*white)/1.02; d[i]=last*3.2; }
    var src=ctx.createBufferSource(); src.buffer=buf; src.loop=true;
    var filt=ctx.createBiquadFilter(); filt.type='lowpass'; filt.frequency.value=420;
    var g=ctx.createGain(); g.gain.value=0.5;
    src.connect(filt); filt.connect(g); g.connect(master); src.start();
    // 遠くの時計のような、ごく小さな音
    function tick(){
      if(!ctx) return;
      var o=ctx.createOscillator(), og=ctx.createGain();
      o.type='sine'; o.frequency.value=1560;
      og.gain.setValueAtTime(0.0,ctx.currentTime);
      og.gain.linearRampToValueAtTime(0.035,ctx.currentTime+0.01);
      og.gain.exponentialRampToValueAtTime(0.0001,ctx.currentTime+0.35);
      o.connect(og); og.connect(master); o.start(); o.stop(ctx.currentTime+0.4);
      tickTimer=setTimeout(tick, 4200+Math.random()*3600);
    }
    tickTimer=setTimeout(tick,1600);
    master.gain.linearRampToValueAtTime(0.16,ctx.currentTime+1.6);
  }
  function stopSound(){
    if(tickTimer) clearTimeout(tickTimer);
    if(ctx){ var c=ctx; ctx=null; master.gain.linearRampToValueAtTime(0.0,c.currentTime+0.6); setTimeout(function(){ c.close(); },700); }
  }
  btn.addEventListener('click',function(){
    var on=btn.getAttribute('aria-pressed')==='true';
    if(on){ stopSound(); btn.setAttribute('aria-pressed','false'); btn.textContent='館内の音を聞く'; }
    else{ startSound(); btn.setAttribute('aria-pressed','true'); btn.textContent='館内の音を止める'; }
  });
})();


(function(){
  // スマホ目次 — 館内案内の札（2026-12-22）。閉時はvisibility:hiddenでタップを吸わない
  var header=document.getElementById('header');
  if(!header || header.querySelector('.toc-btn')) return;
  var btn=document.createElement('button');
  btn.type='button'; btn.className='toc-btn'; btn.textContent='目次';
  btn.setAttribute('aria-expanded','false'); btn.setAttribute('aria-controls','tocPanel');
  var panel=document.createElement('nav');
  panel.className='toc-panel'; panel.id='tocPanel'; panel.setAttribute('aria-label','館内案内');
  var title=document.createElement('div'); title.className='toc-title'; title.textContent='館内案内';
  panel.appendChild(title);
  [['トップ','/'],['作品','/collections/'],['想い','/philosophy/'],['料金','/services/'],['プロフィール','/who-is-syukoc/'],['読み物','/%E8%AA%AD%E3%81%BF%E7%89%A9/'],['お問い合わせ','/contact/']].forEach(function(pair){
    var a=document.createElement('a'); a.textContent=pair[0]; a.href=pair[1]; panel.appendChild(a);
  });
  header.appendChild(btn); header.appendChild(panel);
  function close(){ panel.classList.remove('open'); btn.setAttribute('aria-expanded','false'); }
  btn.addEventListener('click',function(e){
    e.stopPropagation();
    var open=panel.classList.toggle('open');
    btn.setAttribute('aria-expanded',open?'true':'false');
  });
  panel.addEventListener('click',function(e){ if(e.target.closest('a')) close(); });
  document.addEventListener('click',function(e){ if(!header.contains(e.target)) close(); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape') close(); });
})();
setTimeout(function(){document.documentElement.classList.add('trans-ready');},350);

(function(){
  // スマホ: 本日の一作の額／受付札が固定CTAの場所に掛かる間はCTAを退かせ、通り過ぎたら出す（作品・受付文に重ねない）
  // 初期表示・画像/フォント読込後のレイアウト確定・往復スクロールのすべてで再判定する
  var targets=[document.querySelector('.today .frame'),document.querySelector('.reception-plate')].filter(Boolean);
  var cta=document.querySelector('.consult-fixed');
  if(!targets.length || !cta) return;
  var state=null;
  function check(){
    var vh=window.innerHeight, vw=window.innerWidth;
    // CTAの占有域（右下。退避中の変位に影響されない固定値で判定）
    var zone={left:vw-176,top:vh-76};
    var hit=targets.some(function(el){
      var r=el.getBoundingClientRect();
      return r.bottom>zone.top && r.top<vh && r.right>zone.left && r.left<vw;
    });
    if(hit!==state){ state=hit; document.body.classList.toggle('cta-retreat', hit); }
  }
  var ticking=false;
  function queue(){ if(ticking) return; ticking=true; requestAnimationFrame(function(){ ticking=false; check(); }); }
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',queue,{passive:true});
  window.addEventListener('orientationchange',queue);
  window.addEventListener('load',check);
  document.addEventListener('DOMContentLoaded',check);
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(check);
  // 画像の読込で額の位置が動いても追随する
  targets.forEach(function(el){
    el.querySelectorAll('img').forEach(function(img){
      if(!img.complete) img.addEventListener('load',check,{once:true});
    });
  });
  if('ResizeObserver' in window){
    var ro=new ResizeObserver(queue);
    ro.observe(document.body);
  }
  check();
  // レイアウト確定前の初期判定を補う（点滅防止のため状態変化時のみ切替）
  [100,350,800].forEach(function(ms){ setTimeout(check,ms); });
})();
