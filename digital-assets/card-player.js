(() => {
  'use strict';
  if (customElements.get('vault-card-preview')) return;
  const assetBase = new URL('./', document.currentScript.src);
  const uiGuides = new Set(["ui-moments","motion-primitives","animate-ui","analog-ui","react-bits","kibo-ui","shadcn-ui","base-ui","ariakit","mantine","ant-design","ai-elements","assistant-ui","tanstack-table","react-flow","fullcalendar","tiptap","blocknote","element-plus","nuxt-ui","bits-ui","carbon-design-system","daisyui","smoothui","magic-ui","radix-primitives","cmdk","sonner","vaul","toast-ui-calendar","kibo-table","react-aria-tree","allotment","dnd-kit-gallery","govuk-task-list","patternfly-dual-list","primer-action-list","geist-table","saasframe-dashboard","uiverse-switches","uswds-step-indicator"]);
  let playing = null;
  let peeking = null;

  const styles = `
    :host{display:block;position:relative;min-width:0;color:#1d1d1f}
    [hidden]{display:none!important}
    .surface{display:none;background:#f5f5f7}
    :host([data-peek]) .surface{display:block;position:absolute;inset:0;pointer-events:none}
    :host([data-playing]) slot{display:none}
    :host([data-playing]) .surface{display:block}
    .stage{width:100%;height:clamp(204px,16vw,270px);position:relative;display:grid;place-items:center;overflow:hidden;isolation:isolate}
    :host([data-peek]) .stage{height:100%}
    iframe{display:block;border:0;width:100%;height:100%;background:#fafafa}
    iframe.fitted{position:absolute;transform-origin:top left}
    video,img{display:block;width:100%;height:100%;object-fit:contain;position:absolute;inset:0}
    audio{width:calc(100% - 20px);max-width:440px}
    .bar{box-sizing:border-box;display:flex;align-items:center;gap:2px;min-height:38px;padding:2px 5px;background:#fff;border-top:1px solid #dee0ec;color:#404663}
    .bar span{margin-right:auto;padding-left:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:600 11px/1.35 system-ui,sans-serif}
    button{color:inherit;background:transparent;border:0;cursor:pointer;border-radius:5px;min-width:30px;height:30px;display:grid;place-items:center}
    button:focus-visible{outline:2px solid #0071e3}button:hover{background:#e5effa;color:#0066cc}button:disabled{opacity:.30;cursor:default}svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round}
    .error{font:13px/1.6 system-ui;padding:12px;color:#4d5269}
    :host([data-peek]) .bar{display:none}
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
      root.innerHTML='<style>'+styles+'</style><slot></slot><section class="surface" aria-label="卡片预览"><div class="stage"></div><div class="bar"><span></span>'+buttons()+'</div></section>';
      this.stage=root.querySelector('.stage');
      this.surface=root.querySelector('.surface');
      this.addEventListener('pointerenter',event=>{
        if(event.pointerType!=='mouse'||playing||!this.canPeek()||matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        this.timer=setTimeout(()=>{if(this.isConnected && !playing) this.start(true);},420);
      });
      this.addEventListener('pointerleave',()=>{clearTimeout(this.timer);if(peeking===this)this.stop();});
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
    disconnectedCallback(){this.stop();}
    canPeek(){return ['guide','html'].includes(this.dataset.kind) && !this.hasAttribute('data-external');}
    group(){return Array.from(this.closest('.asset-grid')?.querySelectorAll('vault-card-preview') || []);}
    updateButtons(){
      const group=this.group(),index=group.indexOf(this);
      this.shadowRoot.querySelector('[data-action=prev]').disabled=index<=0;
      this.shadowRoot.querySelector('[data-action=next]').disabled=index<0||index>=group.length-1;
    }
    start(peek=false){
      clearTimeout(this.timer);
      if(peek && playing) return;
      if(!peek && playing===this) return;
      if(peeking && peeking!==this) peeking.stop();
      if(!peek && playing && playing!==this) playing.stop();
      const reuse=peeking===this&&this.stage.childElementCount>0;
      if(peek){peeking=this; this.setAttribute('data-peek','');}
      else {
        peeking=null; playing=this;this.removeAttribute('data-peek');this.setAttribute('data-playing','');
        this.closest('.asset-card')?.setAttribute('data-card-playing','');
        this.updateButtons();
      }
      if(!reuse) this.mount();
    }
    stop(focus=false){
      clearTimeout(this.timer);
      if(playing===this) playing=null;
      if(peeking===this) peeking=null;
      this.observer?.disconnect(); this.observer=null;
      if(document.fullscreenElement===this || this.shadowRoot.fullscreenElement) document.exitFullscreen?.().catch(()=>{});
      this.stage.replaceChildren();this.removeAttribute('data-playing');this.removeAttribute('data-peek');this.removeAttribute('data-wide');
      this.closest('.asset-card')?.removeAttribute('data-card-playing');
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
      if(guide){
        const file=original?'inline/official/ui-moments/swipe-confirm.html':uiGuides.has(d.guide)?'inline/reference-ui.html':'inline/reference-motion.html';
        const demo=new URL(file,assetBase);
        if(!original) demo.searchParams.set('id',d.guide);
        url=demo.href;
      }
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
  document.addEventListener('visibilitychange',()=>{if(document.hidden){playing?.stop();peeking?.stop();}});
})();
