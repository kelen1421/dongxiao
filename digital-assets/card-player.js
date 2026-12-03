(() => {
  'use strict';
  if (customElements.get('vault-card-preview')) return;
  const assetBase = new URL('./', document.currentScript.src);
  const uiGuides = new Set(["ui-moments","motion-primitives","animate-ui","analog-ui","react-bits","kibo-ui","shadcn-ui","base-ui","ariakit","mantine","ant-design","ai-elements","assistant-ui","tanstack-table","react-flow","fullcalendar","tiptap","blocknote","element-plus","nuxt-ui","bits-ui","carbon-design-system","daisyui","smoothui","magic-ui","radix-primitives","cmdk","sonner","vaul","toast-ui-calendar","kibo-table","react-aria-tree","allotment","dnd-kit-gallery","govuk-task-list","patternfly-dual-list","primer-action-list","geist-table","saasframe-dashboard","uiverse-switches","uswds-step-indicator"]);
  let playing = null;
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  const motionCovers=new Set();
  let animationFrame=0,lastPaint=0;
  function redrawMotion(now){
    animationFrame=0;
    if(document.hidden||reducedMotion.matches||!motionCovers.size||playing)return;
    if(now-lastPaint>=1000/15){
      lastPaint=now;
      for(const card of motionCovers)card.paintMotion(now);
    }
    animationFrame=requestAnimationFrame(redrawMotion);
  }
  function resumeMotion(){
    if(!animationFrame&&motionCovers.size&&!document.hidden&&!playing&&!reducedMotion.matches)
      animationFrame=requestAnimationFrame(redrawMotion);
  }
  reducedMotion.addEventListener('change',()=>{
    for(const card of motionCovers)card.paintMotion(0);
    resumeMotion();
  });
  const visibleCovers=new IntersectionObserver(entries=>{
    for(const entry of entries){
      const card=entry.target;
      card.visible=entry.isIntersecting&&card.isConnected;
      card.syncCover();
    }
  });


  const styles = `
    :host{display:block;position:relative;min-width:0;color:#1d1d1f}
    [hidden]{display:none!important}
    .surface{display:none;background:#f5f5f7}
    .glimpse{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:1}
    .glimpse:empty,:host([data-playing]) .glimpse{display:none}
    .glimpse canvas{display:block;width:100%;height:100%}
    .glimpse iframe,.glimpse video{pointer-events:none}
    .glimpse iframe{position:absolute;transform-origin:top left}
    :host(:focus-within) .glimpse{outline:3px solid #0071e3;outline-offset:-3px}
    .glimpse video{object-fit:cover;background:#171719}
    :host([data-playing]) slot{display:none}
    :host([data-playing]) .surface{display:block}
    .stage{width:100%;height:clamp(204px,16vw,270px);position:relative;display:grid;place-items:center;overflow:hidden;isolation:isolate}
    iframe{display:block;border:0;width:100%;height:100%;background:#fafafa}
    iframe.fitted{position:absolute;transform-origin:top left}
    video,img{display:block;width:100%;height:100%;object-fit:contain;position:absolute;inset:0}
    audio{width:calc(100% - 20px);max-width:440px}
    .bar{box-sizing:border-box;display:flex;align-items:center;gap:2px;min-height:38px;padding:2px 5px;background:#fff;border-top:1px solid #dee0ec;color:#404663}
    .bar span{margin-right:auto;padding-left:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:600 11px/1.35 system-ui,sans-serif}
    button{color:inherit;background:transparent;border:0;cursor:pointer;border-radius:5px;min-width:30px;height:30px;display:grid;place-items:center}
    button:focus-visible{outline:2px solid #0071e3}button:hover{background:#e5effa;color:#0066cc}button:disabled{opacity:.30;cursor:default}svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round}
    .error{font:13px/1.6 system-ui;padding:12px;color:#4d5269}
    .surface:fullscreen{display:flex;flex-flow:column;height:100%;width:100%}
    .surface:fullscreen .stage{flex:1;min-height:0;height:auto}
    :host([data-wide]) .surface{display:flex;flex-flow:column;height:min(76vh,760px)}
    :host([data-wide]) .stage{flex:1;height:auto}
  `;
  const icons = {
    prev:'<path d="m10 5-6 7 6 7"/>',next:'<path d="m8 5 6 7-6 7"/>',
    replay:'<path d="M4 9a7 7 0 1 1-.4 5M4 3v6h6"/>',
    expand:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6"/>',
    stop:'<path d="m6 6 12 12M18 6 6 18"/>'
  };
  const labels = {prev:'上一项',next:'下一项',replay:'重播',expand:'放大或还原',stop:'收起预览'};
  function safeURL(value){
    if (!value) return '';
    try { const url = new URL(value, document.baseURI); return (url.protocol==='https:' || (url.protocol==='http:' && url.origin===location.origin)) ? url.href : ''; }
    catch { return ''; }
  }
  function buttons(){return Object.entries(icons).map(([name,path])=>'<button type="button" data-action="'+name+'" aria-label="'+labels[name]+'" title="'+labels[name]+'"><svg aria-hidden="true" viewBox="0 0 24 24">'+path+'</svg></button>').join('');}

  class CardPreview extends HTMLElement {
    constructor(){
      super();
      const root=this.attachShadow({mode:'open'});
      root.innerHTML='<style>'+styles+'</style><slot></slot><div class="glimpse" aria-hidden="true" inert></div><section class="surface" aria-label="卡片预览"><div class="stage"></div><div class="bar"><span></span>'+buttons()+'</div></section>';
      this.stage=root.querySelector('.stage');
      this.surface=root.querySelector('.surface');
      this.glimpse=root.querySelector('.glimpse');
      this.addEventListener('error',event=>{
        if(event.target instanceof HTMLImageElement && this.contains(event.target))this.syncCover();
      },true);
      this.addEventListener('keydown',e=>{if(e.key==='Escape'&&playing===this){e.stopPropagation();this.stop(true);}});
      root.addEventListener('click',e=>{
        const button=e.target.closest('[data-action]'); if(!button) return;
        switch(button.dataset.action){
          case 'stop':this.stop(true);break;
          case 'prev':this.skip(-1);break;
          case 'next':this.skip(1);break;
          case 'expand':this.expand();break;
          case 'replay':this.mount();break;
        }
      });
    }
    connectedCallback(){visibleCovers.observe(this);}
    disconnectedCallback(){visibleCovers.unobserve(this);this.visible=false;this.stop();this.releaseCover();}
    guideURL(){
      const id=this.dataset.guide;
      const file=id==='ui-moments'?'inline/official/ui-moments/swipe-confirm.html':uiGuides.has(id)?'inline/reference-ui.html':'inline/reference-motion.html';
      const url=new URL(file,assetBase);
      if(id!=='ui-moments')url.searchParams.set('id',id);
      return url;
    }
    clearCover(){
      this.coverObserver?.disconnect();this.coverObserver=null;
      motionCovers.delete(this);this.artwork=null;this.glimpse.replaceChildren();
    }
    releaseCover(){this.clearCover();this.removeAttribute('data-visual');}
    syncCover(){
      if(!this.visible||document.hidden||this.hasAttribute('data-playing')){this.releaseCover();return;}
      const d=this.dataset,photo=this.querySelector('img');
      if(photo&&(!photo.complete||photo.naturalWidth))return;
      if(this.glimpse.childElementCount)return;
      if(d.kind==='guide'&&globalThis.VaultMotionArtwork?.has(d.guide)){
        const canvas=document.createElement('canvas');
        this.artwork=globalThis.VaultMotionArtwork.create(canvas,d.guide);
        if(!this.artwork)return;
        this.glimpse.append(canvas);this.setAttribute('data-visual','motion');
        this.coverObserver=new ResizeObserver(([{contentRect:r}])=>{
          const density=Math.min(devicePixelRatio||1,1.5);
          canvas.width=Math.max(1,Math.round(r.width*density));
          canvas.height=Math.max(1,Math.round(r.height*density));
          this.paintMotion(0);
        });
        this.coverObserver.observe(this.glimpse);motionCovers.add(this);resumeMotion();return;
      }
      if(d.kind==='guide'&&uiGuides.has(d.guide)&&globalThis.VaultUIArtwork){
        const host=document.createElement('div');
        host.style.cssText='position:absolute;inset:0 auto auto 0;width:340px;height:200px;transform-origin:0 0';
        globalThis.VaultUIArtwork.mount(host.attachShadow({mode:'open'}),d.guide,true);
        this.glimpse.append(host);this.setAttribute('data-visual','ui');
        this.sizeCover(host,340,200);return;
      }
      if(d.kind==='video'){
        const url=safeURL(d.url);if(!url)return;
        const film=document.createElement('video');film.muted=true;film.playsInline=true;film.preload='metadata';
        film.addEventListener('loadedmetadata',()=>{if(Number.isFinite(film.duration)&&film.duration>0)film.currentTime=Math.min(.75,film.duration*.27);},{once:true});
        film.src=url;this.glimpse.append(film);this.setAttribute('data-visual','video');return;
      }
      if(!['guide','html'].includes(d.kind))return;
      const src=d.kind==='guide'?this.guideURL().href:safeURL(d.url);
      if(!src)return;
      const url=new URL(src);
      if(url.origin!==location.origin&&!(url.origin==='https://kelen1421.github.io'&&url.pathname.startsWith('/dongxiao/'))&&url.origin!=='https://site.illli.cc')return;
      if(d.kind==='guide'&&d.guide!=='ui-moments')url.searchParams.set('cover','1');
      const frame=document.createElement('iframe');
      frame.title=d.title||'素材画面';frame.tabIndex=-1;frame.setAttribute('sandbox','allow-scripts');
      frame.referrerPolicy='no-referrer';frame.allow="autoplay 'none'";
      frame.src=url.href;this.glimpse.append(frame);this.setAttribute('data-visual','frame');
      const fixed=d.kind==='guide'?[340,200]:d.layout==='fluid'?[640,376]:[Number(d.width)||1280,Number(d.height)||720];
      this.sizeCover(frame,...fixed);
    }
    sizeCover(element,width,height){
      this.coverObserver=new ResizeObserver(([{contentRect:r}])=>{
        const scale=Math.min(r.width/width,r.height/height);
        element.style.width=width+'px';element.style.height=height+'px';
        element.style.transform='scale('+scale+')';element.style.left=(r.width-width*scale)/2+'px';element.style.top=(r.height-height*scale)/2+'px';
      });
      this.coverObserver.observe(this.glimpse);
    }
    paintMotion(time){
      if(!this.artwork)return;
      const phase=(.42+time/(1000*this.artwork.scene[4]))%1;
      const type=this.artwork.scene[1];
      const avoidBlank=type==='entrance'||type==='trace'||type==='type';
      this.artwork.paint(avoidBlank?Math.max(.28,Math.min(.76,phase)):phase);
    }
    group(){return Array.from(this.closest('.asset-grid')?.querySelectorAll('vault-card-preview') || []);}
    updateButtons(){
      const group=this.group(),index=group.indexOf(this);
      this.shadowRoot.querySelector('[data-action=prev]').disabled=index<=0;
      this.shadowRoot.querySelector('[data-action=next]').disabled=index<0||index>=group.length-1;
    }
    start(){
      if(playing===this)return;
      if(playing)playing.stop();
      this.releaseCover();playing=this;this.setAttribute('data-playing','');
      this.closest('.asset-card')?.setAttribute('data-card-playing','');
      this.updateButtons();this.mount();
    }
    stop(focus=false){
      if(playing===this)playing=null;
      this.observer?.disconnect(); this.observer=null;
      if(document.fullscreenElement===this || this.shadowRoot.fullscreenElement) document.exitFullscreen?.().catch(()=>{});
      this.stage.replaceChildren();this.removeAttribute('data-playing');this.removeAttribute('data-wide');
      this.closest('.asset-card')?.removeAttribute('data-card-playing');
      this.syncCover();resumeMotion();
      if(focus)this.querySelector('button')?.focus({preventScroll:true});
    }
    skip(offset){
      const group=this.group(),next=group[group.indexOf(this)+offset];if(!next)return;
      next.start();next.scrollIntoView({block:'nearest',behavior:'auto'});
      next.shadowRoot.querySelector(offset>0?'[data-action=next]:not(:disabled),[data-action=stop]':'[data-action=prev]:not(:disabled),[data-action=stop]')?.focus({preventScroll:true});
    }
    async expand(){
      if(this.hasAttribute('data-wide')){this.removeAttribute('data-wide');return;}
      if(document.fullscreenElement){await document.exitFullscreen();return;}
      try{if(!this.surface.requestFullscreen)throw Error();await this.surface.requestFullscreen();}
      catch{this.setAttribute('data-wide','');}
    }
    mount(){
      this.observer?.disconnect();this.stage.replaceChildren();
      const d=this.dataset,guide=d.kind==='guide',original=guide&&d.guide==='ui-moments';
      const label=original?'原版交互':guide?'交互示意':d.kind==='audio'?'音频试听':d.kind==='image'?'图片预览':'原件预览';
      this.shadowRoot.querySelector('.bar span').textContent=label;
      let url=safeURL(d.url);
      if(guide)url=this.guideURL().href;
      if(!url){this.fail();return;}
      const isFrame=guide||d.kind==='html';
      const el=document.createElement(isFrame?'iframe':d.kind==='image'?'img':d.kind==='video'?'video':'audio');
      if(isFrame){
        el.title=(d.title||'资源')+' · '+label;el.setAttribute('sandbox','allow-scripts');el.referrerPolicy='no-referrer';
        if(!guide && d.layout!=='fluid'){
          const w=Math.min(Math.max(Number(d.width)||1280,100),4096),h=Math.min(Math.max(Number(d.height)||720,80),4096);
          el.className='fitted';el.style.width=w+'px';el.style.height=h+'px';
          this.observer=new ResizeObserver(([{contentRect:r}])=>{const s=Math.min(r.width/w,r.height/h);el.style.transform='scale('+s+')';el.style.left=((r.width-w*s)/2)+'px';el.style.top=((r.height-h*s)/2)+'px';});
          this.observer.observe(this.stage);
        }
      } else if(d.kind==='image'){el.alt=d.title||'素材图片';}
      else{el.controls=true;el.autoplay=true;el.preload='metadata';if(d.kind==='video'){el.muted=true;el.playsInline=true;}}
      el.addEventListener('error',()=>{if(this.stage.contains(el))this.fail();},{once:true});
      el.src=url;this.stage.append(el);
      if(!isFrame && ['video','audio'].includes(d.kind)) el.play().catch(()=>{});
    }
    fail(){const p=document.createElement('p');p.className='error';p.textContent='预览未能加载，可重播或从详情打开来源。';this.stage.replaceChildren(p);}
  }
  customElements.define('vault-card-preview',CardPreview);

  document.addEventListener('click',event=>{
    const el=event.target.closest?.('[data-card-play]');
    if(el){const player=el.closest('.asset-card')?.querySelector('vault-card-preview');if(player){event.preventDefault();player.start();if(event.detail===0)player.shadowRoot.querySelector('iframe, video, audio, [data-action=stop]')?.focus({preventScroll:true});}}
    if(event.target.closest?.('[data-card-details]')) playing?.stop();
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)playing?.stop();
    for(const card of document.querySelectorAll('vault-card-preview'))if(card.visible)card.syncCover();
    resumeMotion();
  });
})();
