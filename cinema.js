// Present the visible edition. No duplicate catalogue or video download.
(() => {
  if (!window.HTMLDialogElement || !Element.prototype.animate) return;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const text = (selector, scope) => $(selector, scope)?.textContent.trim() || '';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const archive = $('.archive-page'), album = $('.album-page');
  const words = {
    'zh-CN':['播放','暂停','上一页','下一页','退出放映','重播','播放文章','播放影集','阅读全文','照片未能加载','播放首页'],
    en:['Play','Pause','Previous','Next','Close','Replay','Play articles','Play gallery','Read article','Image unavailable','Play introduction'],
    ja:['再生','一時停止','前へ','次へ','閉じる','もう一度','記事を再生','写真を再生','記事を読む','画像を読み込めません','ホームを再生']
  }[document.documentElement.lang];
  const [play,pause,prev,next,close,replay,articles,photos,read,error,intro] = words;
  const label = album ? photos : archive ? articles : intro;
  const launch = document.createElement('button');
  launch.className = 'show-reel';
  launch.type = 'button';
  launch.textContent = label;
  launch.setAttribute('aria-haspopup','dialog');
  if (archive) {
    $('.archive-masthead').append(launch);
    const sync = () => { launch.disabled = !$('.archive-card:not([hidden])'); };
    new MutationObserver(sync).observe($('.archive-grid'),{subtree:true,attributes:true,attributeFilter:['hidden']});
    sync();
  } else if (album) $('.album-heading').append(launch);
  else $('.cover-actions').prepend(launch);

  function headline(el) {
    const parts = [...el.querySelectorAll('span.card-title-phrase')];
    return parts.length ? parts.map(part => part.textContent.trim()).join('\n') : el.textContent.trim();
  }
  function edition() {
    if (album) return all('.album-group:not([hidden]) figure').map(row => ({
      kind:'photo', image:$('img',row).src, title:text('figcaption',row),
      note:text('h2',row.closest('.album-group'))
    }));
    if (archive) return all('.archive-card:not([hidden])').map(row => ({
      kind:'issue', image:$('img',row).src, title:headline($('h2',row)), body:text('.archive-entry p',row),
      note:text('.card-category',row)+'　/　'+text('time',row), href:$('h2 a',row).href
    }));
    const posters = selector => all(selector).slice(0,3).map(el=>el.src);
    return [
      {image:$('.cover-photo').src, title:all('#intro-title span').map(el=>el.textContent.trim()).join('\n'), note:'Denis Wen', body:text('.cover .intro')},
      {image:$('.lead-landscape').src, title:headline($('.latest-title')), note:text('#writing-title'), href:$('.journal-lead-link').href},
      {kind:'workspace', title:'Lester', note:'Open source　/　Agent workspace', body:text('.project-lead')},
      {image:$('.featured-photo img').src, title:text('#hiking-title'), note:text('.featured-photo figcaption')},
      {kind:'posters', title:$('#movies-title').firstChild.textContent, note:'Cinema', images:posters('.film-poster img'), body:text('.movies-intro')},
      {kind:'posters', title:$('#games-title').firstChild.textContent, note:'Play', images:posters('.game-poster img'), body:text('.games > p')},
      {kind:'race', image:$('#f1-austria img').src, title:text('#f1-title'), note:text('.race-series'), body:text('.f1 > p strong')},
      {image:$('.closing-print img').src, title:text('.closing-print p').replace(/([，、,])\s*/, '$1\n'), note:'Denis Wen'}
    ];
  }

  const dialog = document.createElement('dialog');
  dialog.className='reel';
  dialog.setAttribute('aria-label',label);
  dialog.innerHTML = `
    <div class="reel-stage" aria-live="off"></div>
    <div class="reel-header"><span>Denis Wen</span><button class="reel-close" aria-label="${close}">×</button></div>
    <div class="reel-bar">
      <button class="reel-toggle" autofocus></button>
      <span class="reel-count"></span>
      <div class="reel-line"><i></i></div>
      <button class="reel-back" aria-label="${prev}">‹</button>
      <button class="reel-forward" aria-label="${next}">›</button>
    </div>`;
  const stage = $('.reel-stage',dialog), toggle = $('.reel-toggle',dialog);
  const back = $('.reel-back',dialog), forward = $('.reel-forward',dialog);
  const line = $('.reel-line i',dialog);
  const duration = 6000;
  let slides, index, playing, clock, current, startTouch;
  const pad = n => String(n+1).padStart(2,'0');
  const node = (parent,tag,cls,content) => {
    const el=document.createElement(tag);
    el.className=cls;
    if(content) el.textContent=content;
    parent.append(el);
    return el;
  };
  function makeSlide(slide) {
    const frame=node(stage,'section','reel-slide '+(slide.kind || 'landscape'));
    const art=node(frame,'div','reel-art');
    if (slide.kind==='workspace') {
      const diagram=$('.runtime-flow').cloneNode(true);
      art.append(diagram);
    } else {
      for (const src of slide.images || [slide.image]) {
        const image=node(art,'img','');
        image.alt='';
        image.onerror=()=>{image.hidden=true; if(!slide.images) node(art,'span','reel-error',error);};
        image.src=src;
      }
    }
    const copy=node(frame,'div','reel-copy');
    node(copy,'small','',slide.note);
    node(copy,'h2','',slide.title);
    if(slide.body) node(copy,'p','',slide.body);
    if(slide.href) node(copy,'a','',read+'　↗').href=slide.href;
    return frame;
  }

  function status() {
    const end=clock.playState==='finished' && index===slides.length-1;
    const name=end?replay:playing?pause:play;
    toggle.setAttribute('aria-label',name);
    toggle.title=name;
    toggle.dataset.icon=end?'replay':playing?'pause':'play';
    toggle.textContent=end?'↻':'';
    $('.reel-count',dialog).textContent=pad(index)+' / '+String(slides.length).padStart(2,'0');
    back.disabled=index===0;
    forward.disabled=index===slides.length-1;
  }
  function setPlaying(on) {
    playing=on;
    if (on && clock.playState==='finished') return show(0);
    if (on) clock.play();
    else if(clock.playState!=='finished') clock.pause();
    current.classList.toggle('still',!on);
    status();
  }
  function stopClock() {
    if(!clock) return;
    clock.onfinish=null;
    clock.cancel();
  }
  function show(to) {
    if(to<0 || to>=slides.length) return;
    stopClock();
    const old=current;
    const backwards=to<index;
    index=to;
    current=makeSlide(slides[index]);
    if(old) {
      old.inert=true;
      if(reduced.matches) old.remove();
      else {
        const edge=backwards?'0 0 0 100%':'0 100% 0 0';
        current.animate([{clipPath:'inset('+edge+')'},{clipPath:'inset(0 0 0 0)'}],
          {duration:660,easing:'cubic-bezier(.72,0,.2,1)'}).onfinish=()=>old.remove();
      }
    }
    clock=line.animate([{transform:'scaleX('+index/slides.length+')'},
      {transform:'scaleX('+(index+1)/slides.length+')'}],{duration,fill:'both'});
    clock.onfinish=()=>{
      if(!dialog.open || !playing) return;
      if(index+1<slides.length) show(index+1);
      else setPlaying(false);
    };
    setPlaying(playing);
    const upcoming=slides[index+1];
    if(upcoming?.image) new Image().src=upcoming.image;
  }
  function move(direction) {
    if(index+direction<0 || index+direction>=slides.length) return;
    playing=false;
    show(index+direction);
  }
  launch.onclick=()=>{
    slides=edition();
    if(!slides.length) return;
    document.body.append(dialog);
    dialog.showModal();
    playing=!reduced.matches;
    show(0);
  };
  $('.reel-close',dialog).onclick=()=>dialog.close();
  toggle.onclick=()=>setPlaying(!playing);
  back.onclick=()=>move(-1);
  forward.onclick=()=>move(1);
  dialog.addEventListener('keydown',e=>{
    if (e.key==='ArrowLeft'||e.key==='ArrowRight') {
      e.preventDefault();
      move(e.key==='ArrowLeft'?-1:1);
    } else if(e.code==='Space') {
      e.preventDefault();
      if(!e.repeat) setPlaying(!playing);
    }
  });
  stage.addEventListener('focusin',()=>setPlaying(false));
  stage.addEventListener('touchstart',e=>{startTouch=e.touches.length===1?e.touches[0]:null;},{passive:true});
  stage.addEventListener('touchcancel',()=>{startTouch=null;});
  stage.addEventListener('touchend',e=>{
    if(!startTouch) return;
    const last=e.changedTouches[0], x=last.clientX-startTouch.clientX;
    if(Math.abs(x)>45 && Math.abs(x)>Math.abs(last.clientY-startTouch.clientY)) move(x<0?1:-1);
    startTouch=null;
  });
  let lastWheel=-Infinity;
  stage.addEventListener('wheel',e=>{
    if(e.ctrlKey || Math.abs(e.deltaX)<=Math.abs(e.deltaY)) return;
    e.preventDefault();
    if(e.timeStamp-lastWheel>240) move(Math.sign(e.deltaX));
    lastWheel=e.timeStamp;
  },{passive:false});
  document.addEventListener('visibilitychange',()=>{if(document.hidden && dialog.open) setPlaying(false);});
  reduced.addEventListener('change',()=>{if(dialog.open) setPlaying(false);});
  // The archive cover is behind the modal. Let the article use its own
  // entry transition instead of morphing a hidden thumbnail.
  addEventListener('pageswap', event=>{
    if(dialog.open) event.viewTransition?.skipTransition();
  });
  dialog.onclose=()=>{
    stopClock();
    stage.replaceChildren();
    current=null;
    dialog.remove();
    launch.focus({preventScroll:true});
  };
})();
