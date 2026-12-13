(() => {
  const root = document.documentElement;
  const home = document.querySelector('.home-page .site-header');
  const quiet = matchMedia('(prefers-reduced-motion: reduce)');
  const lang = root.lang;
  const terms = {
    'zh-CN': {all:'全部', prev:'上一项',next:'下一项',detail:'查看详情',close:'关闭', search:'搜索', placeholder:'搜索文章、项目与照片',empty:'没有匹配的内容',error:'搜索暂时不可用，请稍后重试。',keys:'↑ ↓ 选择 · Enter 打开 · Esc 关闭',loading:'正在加载搜索索引…',quick:'快速访问',home:'首页',writing:'文章',gallery:'图库',project:'Lester'},
    en: {all:'All',prev:'Previous',next:'Next',detail:'Details',close:'Close',search:'Search',placeholder:'Search articles, projects and photos',empty:'No matching content',error:'Search is unavailable. Please try again.',keys:'↑ ↓ Navigate · Enter Open · Esc Close',loading:'Loading search index…',quick:'Quick access',home:'Home',writing:'Writing',gallery:'Gallery',project:'Lester'},
    ja: {all:'すべて',prev:'前へ',next:'次へ',detail:'詳細',close:'閉じる',search:'検索',placeholder:'記事・プロジェクト・写真を検索',empty:'一致する内容がありません',error:'検索を利用できません。再試行してください。',keys:'↑ ↓ 選択 · Enter 開く · Esc 閉じる',loading:'検索インデックスを読み込み中…',quick:'クイックアクセス',home:'ホーム',writing:'記事',gallery:'写真',project:'Lester'}
  }[lang] || {};
  const prefix = lang === 'en' || lang === 'ja' ? '/' + lang + '/' : '/';
  if (home) {
    const nav = home.querySelector('.liquid-nav');
    const toggle = home.querySelector('.nav-toggle');
    root.classList.add('enhanced-nav');
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
      const open=toggle.getAttribute('aria-expanded')!=='true';
      toggle.setAttribute('aria-expanded',String(open));
      home.classList.toggle('menu-open',open);
    });
    const closeNav=()=>{toggle.setAttribute('aria-expanded','false');home.classList.remove('menu-open');};
    nav.addEventListener('click',e=>{if(e.target.closest('a'))closeNav();});
    document.addEventListener('click',e=>{if(!home.contains(e.target))closeNav();});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&home.classList.contains('menu-open')){closeNav();toggle.focus();}});
    let last;
    function update() {
      const fixed=scrollY>120;
      if(last!==fixed){home.classList.toggle('is-docked',fixed);dispatchEvent(new Event('navmaterialchange'));last=fixed;}
      const hashLinks=[...nav.querySelectorAll('a[href^="#"]')];
      const current=hashLinks.filter(a=>document.querySelector(a.hash)?.getBoundingClientRect().top<160).sort((a,b)=>document.querySelector(b.hash).getBoundingClientRect().top-document.querySelector(a.hash).getBoundingClientRect().top)[0];
      hashLinks.forEach(a=>a.toggleAttribute('data-current',a===current));
      if(nav.dataset.currentHref !== (current?.hash||'')){nav.dataset.currentHref=current?.hash||'';dispatchEvent(new Event('navselectionchange'))}
    }
    let pending=false;
    addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;update()})}},{passive:true});
    update();
  }

  // Non-home pages keep a compact reading toolbar within reach.
  const readingHeader=document.querySelector('.writing-header,.album-bar');
  if(readingHeader){
    const threshold=document.querySelector('.post-hero');
    let docked=false, scheduled=false;
    const refresh=()=>{scheduled=false;const next=scrollY>(threshold?Math.min(threshold.offsetHeight*.78,430):72);if(next!==docked){readingHeader.classList.toggle('is-docked',next);dispatchEvent(new Event('navmaterialchange'));docked=next;}};
    addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(refresh)}},{passive:true});refresh();
  }

  function setupTabs(group,buttons) {
    const indicator=document.createElement('span');indicator.className='tabs-indicator';indicator.setAttribute('aria-hidden','true');group.prepend(indicator);
    const sync=()=>{const selected=buttons.find(b=>b.getAttribute('aria-pressed')==='true');if(!selected)return;group.style.setProperty('--tab-x',selected.offsetLeft+'px');group.style.setProperty('--tab-y',selected.offsetTop+'px');group.style.setProperty('--tab-w',selected.offsetWidth+'px');group.style.setProperty('--tab-h',selected.offsetHeight+'px')};
    new ResizeObserver(sync).observe(group);group.addEventListener('tabschange',sync);group.addEventListener('keydown',event=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)||!buttons.includes(event.target))return;event.preventDefault();const index=buttons.indexOf(event.target);const next=event.key==='Home'?0:event.key==='End'?buttons.length-1:(index+(event.key==='ArrowLeft'?-1:1)+buttons.length)%buttons.length;buttons[next].focus();buttons[next].click()});sync();
  }
  window.SiteTabs={setup:setupTabs};
  const album=document.querySelector('.album-index');
  if(album){
    const links=[...album.querySelectorAll('a')];
    const all=document.createElement('button');all.type='button';all.textContent=terms.all;all.dataset.group='all';all.setAttribute('aria-pressed','true');album.prepend(all);album.classList.add('ui-tabs');
    const controls=[all,...links];
    const groups=[...document.querySelectorAll('.album-group')];
    function choose(id,write){
      groups.forEach(el=>el.hidden=id!=='all'&&el.id!==id);
      controls.forEach(el=>el.setAttribute('aria-pressed',String((el.dataset.group||el.hash.slice(1))===id)));
      album.dispatchEvent(new Event('tabschange'));
      if(write){const url=new URL(location.href);url.hash=id==='all'?'':id;history.replaceState(history.state,'',url)}
    }
    controls.forEach(el=>el.addEventListener('click',event=>{
      event.preventDefault();
      if(el.getAttribute('aria-pressed')==='true') return;
      choose(el.dataset.group||el.hash.slice(1),true);
    }));
    setupTabs(album,controls);const read=()=>choose(groups.some(g=>'#'+g.id===location.hash)?location.hash.slice(1):'all',false);read();addEventListener('hashchange',read);
  }

  // One step per horizontal swipe, including its momentum tail.
  function horizontalSwipe(step) {
    let last = -Infinity, distance = 0, moved = false;
    return event => {
      if (event.ctrlKey || event.metaKey) return false;
      const x = event.shiftKey && !event.deltaX ? event.deltaY : event.deltaX;
      if (!x || (!event.shiftKey && Math.abs(x) <= Math.abs(event.deltaY))) return false;
      event.preventDefault();
      const delta = x * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerWidth : 1);
      if (event.timeStamp - last > 150 || (distance * delta < 0 && Math.abs(delta) >= 5)) {
        distance = 0;
        moved = false;
      }
      last = event.timeStamp;
      if (!moved) {
        distance += delta;
        if (Math.abs(distance) >= 16) {
          moved = true;
          step(Math.sign(distance));
        }
      }
      return true;
    };
  }
  window.galleryHorizontalSwipe = horizontalSwipe;

  document.querySelectorAll('[data-carousel]').forEach(track=>{
    const shell=document.createElement('div');shell.className='carousel-shell';
    const toolbar=document.createElement('div');toolbar.className='carousel-toolbar';
    const viewport=document.createElement('div');viewport.className='carousel-viewport';
    const make=(label,txt)=>{const b=document.createElement('button');b.type='button';b.className='ui-icon';b.setAttribute('aria-label',label);b.textContent=txt;return b};
    const prev=make(terms.prev,'‹'),next=make(terms.next,'›');
    track.before(shell);shell.append(toolbar,viewport);toolbar.append(prev,next);viewport.append(track);
    viewport.tabIndex=0;viewport.setAttribute('aria-label',track.closest('section').querySelector('h2,h3')?.textContent||terms.gallery);
    // Observe each photo within the rail so both native scrolling and
    // Embla dragging can move the picture without moving its hit target.
    if(track.matches('.f1-gallery') && window.IntersectionObserver){
      const framing = new IntersectionObserver(entries=>{
        for(const entry of entries){
          const zoom = 1 + Math.max(0, .88-entry.intersectionRatio)*.22;
          entry.target.style.setProperty('--race-zoom',zoom.toFixed(3));
        }
      },{root:viewport,threshold:Array.from({length:41},(_,i)=>i/40)});
      for(const photo of track.children) framing.observe(photo);
    }
    // Fine pointers include Mac trackpads. Leave horizontal scrolling and
    // momentum to the browser, without a wheel threshold or snap-back.
    if (window.EmblaCarousel && matchMedia('(pointer: coarse) and (hover: none)').matches) {
      viewport.classList.add('is-embla');
      const api=window.EmblaCarousel(viewport,{align:'start',dragFree:true,containScroll:'trimSnaps',duration:quiet.matches?0:26});
      const sync=()=>{prev.disabled=!api.canScrollPrev();next.disabled=!api.canScrollNext()};
      api.on('select',sync).on('reInit',sync);
      sync();
      prev.onclick=()=>api.scrollPrev();
      next.onclick=()=>api.scrollNext();
    } else {
      const sync=()=>{
        prev.disabled=track.scrollLeft<=1;
        next.disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-1;
      };
      track.addEventListener('scroll',sync,{passive:true});
      new ResizeObserver(sync).observe(track);
      sync();
      function step(dir) {
        const left=track.getBoundingClientRect().left;
        const offsets=Array.from(track.children, child=>child.getBoundingClientRect().left-left);
        if(dir<0) offsets.reverse();
        const dx=offsets.find(x=>dir*x>2) ?? dir*track.clientWidth;
        track.scrollBy({left:dx,behavior:quiet.matches?'instant':'smooth'});
      }
      prev.onclick=()=>step(-1);
      next.onclick=()=>step(1);

      // Mouse dragging is separate from trackpad scrolling and touch.
      let drag=null, dragged=false;
      track.addEventListener('dragstart',e=>e.preventDefault());
      track.addEventListener('pointerdown',e=>{
        dragged=false;
        if(e.pointerType==='mouse' && e.button===0 && !e.target.closest('button'))
          drag={id:e.pointerId,x:e.clientX,left:track.scrollLeft};
      });
      track.addEventListener('pointermove',e=>{
        if(drag?.id!==e.pointerId || !(e.buttons&1)) return;
        const dx=drag.x-e.clientX;
        if(!dragged && Math.abs(dx)<5) return;
        if(!dragged) track.setPointerCapture(e.pointerId);
        dragged=true;
        track.scrollLeft=drag.left+dx;
      });
      const release=()=>{drag=null};
      track.addEventListener('pointerup',release);
      track.addEventListener('pointercancel',release);
      track.addEventListener('click',e=>{
        if(dragged && e.detail){e.preventDefault();e.stopPropagation();dragged=false}
      },true);
    }
    viewport.addEventListener('keydown',e=>{if(e.target!==viewport)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();(e.key==='ArrowLeft'?prev:next).click()}});
  });
  const cards=document.querySelectorAll('.film-card,.game-poster');
  for(const card of cards){
    const link=card.matches('a')?card:card.querySelector('a');
    const isFilm=card.matches('.film-card');const heading=isFilm?card.querySelector('h4')?.textContent:card.querySelector('span')?.textContent;
    const description=isFilm?card.querySelector('p')?.textContent:[...document.querySelectorAll('.game-notes dt')].find(el=>el.textContent===heading||heading?.startsWith(el.textContent)||el.textContent?.startsWith(heading||''))?.nextElementSibling?.textContent;
    const details=document.createElement('button');details.className='ui-button';details.type='button';details.textContent=terms.detail;details.setAttribute('aria-label',terms.detail+' '+heading);
    if(isFilm)card.append(details);else {link.addEventListener('click',e=>{if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();openDetail()});}
    function openDetail(){
      const d=document.createElement('dialog');d.className='ui-dialog detail-dialog';d.setAttribute('aria-label',heading);const body=document.createElement('div');body.className='detail-body';const close=document.createElement('button');close.className='ui-icon';close.type='button';close.textContent='×';close.setAttribute('aria-label',terms.close);const img=link.querySelector('img').cloneNode();img.removeAttribute('loading');const h=document.createElement('h2');h.textContent=heading;const p=document.createElement('p');p.textContent=description||'';const original=document.createElement('a');original.className='ui-button';original.href=link.href;original.target='_blank';original.rel='noopener';original.textContent=terms.gallery || terms.detail;body.append(close,img,h,p,original);d.append(body);document.body.append(d);close.addEventListener('click',()=>d.close());d.addEventListener('close',()=>{d.remove();(isFilm?details:link).focus({preventScroll:true})});d.showModal();
    }
    if(isFilm)details.addEventListener('click',openDetail);
  }

  const toggles=[...document.querySelectorAll('.search-toggle')];toggles.forEach(b=>{b.hidden=false;b.addEventListener('click',openSearch)});
  let searchPromise;
  function openSearch(){
    if(document.querySelector('dialog[open]'))return;
    let d=document.querySelector('.command-dialog');
    if(!d){d=createSearch();document.body.append(d)}
    d._trigger=document.activeElement;d.showModal();d.querySelector('input').focus();
  }
  document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch()}});
  function createSearch(){
    const d=document.createElement('dialog');d.className='ui-dialog command-dialog';d.setAttribute('aria-label',terms.search);
    const head=document.createElement('div');head.className='command-head';const icon=document.createElement('span');icon.className='search-icon';icon.setAttribute('aria-hidden','true');
    const input=document.createElement('input');input.type='search';input.setAttribute('role','combobox');input.setAttribute('aria-expanded','true');input.setAttribute('aria-controls','command-results');input.setAttribute('aria-autocomplete','list');input.placeholder=terms.placeholder;input.setAttribute('aria-label',terms.search);input.autocomplete='off';
    const close=document.createElement('button');close.className='ui-icon';close.type='button';close.textContent='×';close.setAttribute('aria-label',terms.close);close.onclick=()=>d.close();
    head.append(icon,input,close);
    const state=document.createElement('p');state.className='command-status';state.setAttribute('role','status');const list=document.createElement('ul');list.className='command-results';list.id='command-results';list.setAttribute('role','listbox');
    const footer=document.createElement('footer');footer.textContent=terms.keys;d.append(head,state,list,footer);
    let sequence=0,timer,active=-1;
    function row(title,url,excerpt){
      const li=document.createElement('li');const a=document.createElement('a');a.id='command-result-'+list.children.length;a.setAttribute('role','option');a.href=url;const strong=document.createElement('strong');strong.textContent=title;a.append(strong);
      if(excerpt){const p=document.createElement('p');const parsed=new DOMParser().parseFromString(excerpt,'text/html');for(const node of parsed.body.childNodes){if(node.nodeName==='MARK'){const mark=document.createElement('mark');mark.textContent=node.textContent;p.append(mark)}else p.append(document.createTextNode(node.textContent||''))}a.append(p)}
      li.append(a);list.append(li);
    }
    function select(index){const links=[...list.querySelectorAll('a')];active=Math.max(0,Math.min(links.length-1,index));links.forEach((a,i)=>{a.classList.toggle('is-selected',i===active);a.setAttribute('aria-selected',String(i===active))});if(links[active]){links[active].scrollIntoView({block:'nearest'});input.setAttribute('aria-activedescendant',links[active].id)}else input.removeAttribute('aria-activedescendant')}
    function quick(){list.replaceChildren();state.textContent=terms.quick;for(const [label,url] of [[terms.home,prefix],[terms.writing,prefix+'writing/'],[terms.gallery,prefix+'gallery/'],['Lester',prefix+'#projects']])row(label,url);select(0)}
    async function run(){
      const q=input.value.trim();const token=++sequence;if(!q){quick();return}
      state.textContent=terms.loading;list.replaceChildren();input.removeAttribute('aria-activedescendant');
      try{
        searchPromise ||= import('/pagefind/pagefind.js').then(async mod=>{await mod.options({language:lang.toLowerCase(),baseUrl:'/'});await mod.init();return mod}).catch(err=>{searchPromise=null;throw err});
        const pf=await searchPromise;const found=await pf.search(q);const data=await Promise.all(found.results.slice(0,15).map(r=>r.data()));if(token!==sequence)return;list.replaceChildren();state.textContent=data.length?'':terms.empty;
        for(const item of data)row(item.meta.title||item.url,item.url,item.excerpt);select(0);
      }catch(e){if(token===sequence)state.textContent=terms.error;}
    }
    input.addEventListener('input',e=>{if(e.isComposing)return;clearTimeout(timer);sequence++;timer=setTimeout(run,130)});
    input.addEventListener('compositionend',()=>{clearTimeout(timer);timer=setTimeout(run,80)});
    d.addEventListener('keydown', event => {
      if (event.isComposing) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        d.close();
      } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        select(active + (event.key === 'ArrowDown' ? 1 : -1));
      } else if (event.key === 'Enter' && event.target === input) {
        const result = list.querySelectorAll('a')[active];
        if (result) {
          event.preventDefault();
          result.click();
        }
      }
    });
    d.addEventListener('click',e=>{if(e.target===d)d.close()});
    d.addEventListener('close',()=>{sequence++;clearTimeout(timer);input.value='';quick();d._trigger?.focus({preventScroll:true})});quick();return d;
  }
})();

(() => {
 if(!('onpageswap' in window))return;
 const slug=url=>new URL(url,location.href).pathname.match(/\/writing\/([^/]+)\/$/)?.[1];
 function mark(id){if(!id)return;const image=[...document.querySelectorAll('[data-transition-cover]')].find(i=>i.dataset.transitionCover===id&&!i.closest('[hidden]'));if(image)image.style.viewTransitionName='article-cover';}
 addEventListener('pageswap',event=>{if(!event.viewTransition)return;mark(slug(event.activation?.entry?.url||location.href)||slug(location.href));event.viewTransition.finished.finally(()=>document.querySelectorAll('[data-transition-cover]').forEach(el=>el.style.removeProperty('view-transition-name')));});
 addEventListener('pagereveal',event=>{if(!event.viewTransition)return;mark(slug(location.href)||slug(window.navigation?.activation?.from?.url||location.href));event.viewTransition.finished.finally(()=>document.querySelectorAll('[data-transition-cover]').forEach(el=>el.style.removeProperty('view-transition-name')));});
})();
