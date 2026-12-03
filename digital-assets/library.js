(()=>{'use strict';
const $=s=>document.querySelector(s),repo='kelen1421/dongxiao',base=new URL('../',location.href),rawBase='https://raw.githubusercontent.com/'+repo+'/main/',cats=['全部','动效','镜头','人物','场景','UI','图片','音频','文档','其他'];
let facet='',assets=[],category='全部',collection='',favoritesOnly=false,selected=null,resizeObserver=null,loading=false,zipFiles=null;
let uiGroups=[],limit=48,hasOpened=false;
let favorites;try{favorites=new Set(JSON.parse(localStorage.getItem('kelen-asset-favorites')||'[]'));}catch{favorites=new Set();}
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeLink=value=>{try{const u=new URL(value);return u.protocol==='https:'?u.href:'#';}catch{return '#';}};
const pathURL=p=>{const [path,query]=p.split('?');return new URL(path.split('/').map(encodeURIComponent).join('/')+(query?'?'+query:''),base).href;};
const mime=p=>({png:'image',jpg:'image',jpeg:'image',webp:'image',svg:'image',gif:'image',avif:'image',mp4:'video',webm:'video',mov:'video',mp3:'audio',wav:'audio',ogg:'audio',m4a:'audio',html:'html',htm:'html',pdf:'pdf',zip:'zip',txt:'text',md:'text',json:'text',csv:'text',js:'text',css:'text'}[p.split('?')[0].split('.').pop().toLowerCase()]||'info');
const size=n=>n>=1048576?(n/1048576).toFixed(1)+' MB':n>=1024?Math.ceil(n/1024)+' KB':n+' B';
const key=a=>a.key||a.path;const cleanPath=p=>typeof p==='string'&&!p.startsWith('/')&&!p.includes('\\')&&!p.includes('\0')&&!p.split('/').some(x=>x==='..'||x==='.'||x==='__proto__')&&p.length<800;
function notify(text){$('#toast').textContent=text;$('#toast').hidden=false;clearTimeout(notify.timer);notify.timer=setTimeout(()=>$('#toast').hidden=true,5500);}
async function json(url){const r=await fetch(url,{cache:'no-cache',signal:AbortSignal.timeout(12000)});if(!r.ok)throw new Error('读取失败（'+r.status+'）');return r.json();}
async function load(){if(loading)return;loading=true;$('#refresh').disabled=true;$('#status').textContent='正在同步个人仓库…';try{
 const [data,groups,snap]=await Promise.all([json('catalog.json?refresh='+Date.now()),json('ui-categories.json'),json('ui2v-snapshot.json')]);if(!Array.isArray(data.items))throw new Error('素材目录格式无效');assets=data.items.filter(a=>cleanPath(a.path));uiGroups=groups.groups;mergeSnapshot(snap);const previousCount=assets.length;if(!hasOpened){hasOpened=true;const dest=new URLSearchParams(location.search).get("view");if(dest==="ui")category="UI";if(dest==="ui2v")collection="UI2V 动效";if(dest==="motion")collection="动效参考库";}renderNav();render();
 try{const tree=await json('https://api.github.com/repos/'+repo+'/git/trees/main?recursive=1');if(tree.truncated)throw new Error();for(const f of tree.tree||[]){if(f.type!=='blob'||!f.path.startsWith('digital-assets/uploads/')||f.path.endsWith('README.md')||!cleanPath(f.path)||assets.some(a=>a.path===f.path)||mime(f.path)==='info')continue;const kind=mime(f.path);assets.push({key:f.path,path:f.path,title:f.path.split('/').pop().replace(/\.[^.]+$/,''),category:({image:'图片',video:'镜头',audio:'音频',html:'UI',zip:'其他'}[kind]||'文档'),byteSize:f.size,createdAt:new Date().toISOString(),collection:'仓库上传',tags:['仓库上传'],width:1280,height:720});}}
 catch{$('#status').textContent='已读取素材目录；新上传文件的检索暂时不可用。';}
 if($('#status').textContent==='正在同步个人仓库…')$('#status').textContent='';if(assets.length!==previousCount){renderNav();render();}
 }catch(e){$('#status').textContent=e.message+'，请稍后点击同步仓库重试。';}finally{loading=false;$('#refresh').disabled=false;}}
function renderNav(){$('#total').textContent=assets.length;$('#fav-count').textContent=assets.filter(a=>favorites.has(key(a))).length;$('#categories').innerHTML=cats.slice(1).map(c=>`<button data-cat="${c}" class="${category===c?'selected':''}">${c}<span>${assets.filter(a=>a.category===c).length}</span></button>`).join('');$('#tabs').innerHTML=cats.map(c=>`<button data-cat="${c}" class="${category===c?'active':''}">${c}</button>`).join('');const collections=[...new Set(assets.map(a=>a.collection).filter(Boolean))];$('#collections').innerHTML=collections.map(c=>`<button data-collection="${escape(c)}" class="${collection===c?'selected':''}">${escape(c)}</button>`).join('');$('#all').className=category==='全部'&&!collection&&!favoritesOnly?'selected':'';$('#favorites').className=favoritesOnly?'selected':'';}
function mergeSnapshot(snapshot){
 const existing=new Map(assets.filter(a=>a.sourceSlug).map(a=>[a.sourceSlug,a]));
 for(const r of snapshot.items){
   if(existing.has(r.slug)){const a=existing.get(r.slug);if(!a.collection)a.collection='UI2V 动效';continue;}
   const slug=r.slug, pack=r.pack, root='digital-assets/official/ui2v/'+slug+'/',source='https://github.com/illli-studio/motions/tree/'+snapshot.revision+'/motions/itelmn/'+encodeURIComponent(slug);
   const url='digital-assets/ui2v-view.html?'+new URLSearchParams({slug,entry:r.entry,revision:snapshot.revision});
   assets.push({key:'ui2v:'+slug,sourceSlug:slug,path:pack?root+'official.zip':'digital-assets/ui2v-source/motions/itelmn/'+slug+'/'+r.entry,previewPath:pack?root+'play.html':url,
    snapshot:true,packed:!!pack,sourceUrl:source,officialPage:r.owner?'https://ui2v.com/'+encodeURIComponent(r.owner)+'/'+encodeURIComponent(slug):'',author:r.author||'',snapshotThumb:r.thumbnail||'',downloadUrl:'https://ui2v.com/api/v1/download?slug='+encodeURIComponent(slug),title:pack?.title||r.title||slug.replace(/[-_]+/g,' '),
    category:'动效',collection:'UI2V 动效',description:pack?.description||r.summary||('固定版本包含 '+r.files+' 个文件。'),tags:['UI2V',...(pack?.tags||[])],license:pack?pack.license+' · 附第三方声明':'见作品源目录',byteSize:pack?.bytes||r.bytes,createdAt:snapshot.createdAt,width:pack?.width||800,height:pack?.height||450,version:pack?.version||r.version||snapshot.revision.slice(0,8)});
 }
}
function assetCard(a){
 const k=key(a),guide=k.startsWith('guide:'),path=a.previewPath||a.path,kind=guide?'guide':mime(path),playable=['guide','html','image','audio','video'].includes(kind);
 const thumb=a.snapshotThumb?safeLink(a.snapshotThumb):a.thumbnail?pathURL(a.thumbnail):kind==='image'?pathURL(path):'';
 const label=kind==='guide'?(k==='guide:ui-moments'?'试玩原版':'试玩示例'):kind==='image'?'点击预览':kind==='audio'?'点击试听':'点击播放';
 const action=playable?'data-card-play':'data-open="'+escape(k)+'"';
 const cover=`<button class="cover" ${action} aria-label="${escape((playable?label:'查看详情')+' '+a.title)}">${thumb?`<img src="${escape(thumb)}" alt="" loading="lazy">`:guide||kind==='html'||kind==='video'?`<span class="cover-caption">${escape(a.title)}</span>`:`<div class="hero-placeholder"><strong>${kind==='html'?'▶':kind==='zip'?'▤':kind==='audio'?'♫':'◇'}</strong><small>${escape(a.snapshot?'UI2V · '+(a.packed?'完整源包':'版本快照'):a.category)}</small></div>`}<span class="format">${escape(a.category)}</span>${playable?`<span class="play-badge">${label}</span>`:''}</button>`;
 const preview=playable?`<vault-card-preview data-kind="${kind}" data-title="${escape(a.title)}" ${guide?`data-guide="${escape(k.slice(6))}"`:`data-url="${escape(pathURL(path))}"`} data-width="${Number(a.width)||1280}" data-height="${Number(a.height)||720}" ${k.startsWith('motion-lab:')||a.snapshot?'data-layout="fluid"':''} ${a.snapshot?'data-external':''}>${cover}</vault-card-preview>`:cover;
 const groups=uiGroups.filter(g=>g.ids.includes(k)).map(g=>g.name),sub=groups.length?groups:a.tags||[];
 return `<article class="asset-card">${preview}<div class="asset-info"><button class="asset-title" ${action}>${escape(a.title)}</button><button class="icon-button favorite ${favorites.has(k)?'is-favorite':''}" data-fav="${escape(k)}" aria-label="${favorites.has(k)?'取消收藏':'收藏'} ${escape(a.title)}">${favorites.has(k)?'★':'☆'}</button><p>${escape(a.collection||a.category)}<span>${escape(guide?a.tags[0]:size(a.byteSize||0))}</span></p><div class="card-lower"><div class="tag-row">${sub.slice(0,2).map(t=>`<span>${escape(t)}</span>`).join('')}</div><button class="card-details" data-card-details data-open="${escape(k)}">详情</button></div></div></article>`;
}
function render(){
 const q=$('#search').value.trim().toLowerCase(),sort=$('#sort').value;
 const ui=category==='UI'||collection==='UI 组件库';
 const rows=assets.filter(a=>(category==='全部'||a.category===category)&&(!collection||a.collection===collection)&&(!favoritesOnly||favorites.has(key(a)))&&(!q||[a.title,a.description,a.author,a.collection,a.category,a.sourceSlug,...(a.tags||[]),...uiGroups.filter(g=>g.ids.includes(key(a))).map(g=>g.name)].join(' ').toLowerCase().includes(q)));
 const choices=ui?uiGroups.map(g=>({name:g.name,ids:new Set(g.ids)})):collection==='动效参考库'?[...new Set(rows.map(a=>a.tags?.[0]).filter(Boolean))].map(name=>({name,ids:new Set(rows.filter(a=>a.tags?.[0]===name).map(key))})):[];
 if(ui){const assigned=new Set(uiGroups.flatMap(g=>g.ids));const rest=rows.filter(a=>!assigned.has(key(a)));if(rest.length)choices.push({name:'待分类',ids:new Set(rest.map(key))});}
 const home=category==='全部'&&!collection&&!favoritesOnly&&!q;
 const heading=$('#title-text').parentElement;
 const level=home?'H2':'H1';
 if(heading.tagName!==level){
   const replacement=document.createElement(level);
   replacement.append(...heading.childNodes);
   heading.replaceWith(replacement);
 }
 $('#hero').hidden=!home;
 const section=home?'overview':favoritesOnly?'favorites':category==='UI'?'ui':category==='动效'?'motion':'';
 document.querySelectorAll('.global-nav [data-view]').forEach(el=>{if(el.dataset.view===section)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');});
 Studio.shelves($('#shelves'),assets,home);
 const node=$('#facets');node.hidden=!ui&&collection!=='动效参考库';
 if(!node.hidden)node.innerHTML=[{name:'',count:rows.length},...choices.map(g=>({name:g.name,count:rows.filter(a=>g.ids.has(key(a))).length})).filter(g=>g.count||g.name===facet)].map(g=>`<button data-facet="${escape(g.name)}" aria-pressed="${facet===g.name}">${escape(g.name||'全部用途')} <small>${g.count}</small></button>`).join('');
 const current=choices.find(g=>g.name===facet);
 const filtered=facet?rows.filter(a=>current?.ids.has(key(a))):rows;
 filtered.sort((a,b)=>sort==='name'?a.title.localeCompare(b.title,'zh'):sort==='size'?(b.byteSize||0)-(a.byteSize||0):Number(!!a.snapshot&&!a.packed)-Number(!!b.snapshot&&!b.packed)||(b.createdAt||'').localeCompare(a.createdAt||''));
 $('#count').textContent=filtered.length.toLocaleString('zh-CN');$('#title-text').textContent=q?'搜索结果':collection||(favoritesOnly?'我的收藏':category==='全部'?'全部资产':category);
 $('#grid').innerHTML=filtered.length?filtered.slice(0,limit).map(assetCard).join(''):'<p class="no-results">没有找到对应素材，换个关键词试试。</p>';
 $('#more').hidden=limit>=filtered.length;$('#more').textContent='加载更多（还剩 '+Math.max(0,filtered.length-limit)+' 项）';
}
function frame(stage,url,a){stage.replaceChildren();const fit=document.createElement('div');fit.className='frame-fit';const f=document.createElement('iframe');f.src=url;f.title=a.title+' 在线预览';f.setAttribute('sandbox','allow-scripts');f.referrerPolicy='no-referrer';fit.append(f);stage.append(fit);const w=Number(a.width)||1280,h=Number(a.height)||720;const obs=new ResizeObserver(([e])=>{const s=Math.min(e.contentRect.width/w,e.contentRect.height/h);Object.assign(f.style,{width:w+'px',height:h+'px',transform:`scale(${s})`,left:(e.contentRect.width-w*s)/2+'px',top:(e.contentRect.height-h*s)/2+'px'});});obs.observe(fit);return ()=>{obs.disconnect();fit.remove();};}

async function content(a){const stage=$('#stage');resizeObserver?.();resizeObserver=null;zipFiles=null;stage.className='preview-stage';$('#preview-note').textContent='';const path=a.previewPath||a.path,kind=mime(path);$('#preview-type').textContent=kind==='html'?'可播放动效':kind==='zip'?'原包内容预览':'在线预览';$('#replay').hidden=kind!=='html';
 if(a.key?.startsWith('guide:')){Studio.detail(stage,a);$('#preview-type').textContent='项目参考卡';return;}
 if(kind==='html'){resizeObserver=frame(stage,pathURL(path),a);return;}
 if(kind==='image'){stage.innerHTML=`<img src="${escape(pathURL(path))}" alt="${escape(a.title)}">`;return;}
 if(kind==='video'){stage.innerHTML=`<video src="${escape(pathURL(path))}" controls autoplay muted playsinline></video>`;return;}
 if(kind==='audio'){stage.innerHTML=`<div class="audio-preview"><p>${escape(a.title)}</p><audio src="${escape(pathURL(path))}" controls></audio></div>`;return;}
 if(kind==='pdf'){stage.innerHTML=`<iframe src="${escape(pathURL(path))}" title="${escape(a.title)} PDF"></iframe>`;return;}
 stage.classList.add('document-stage');stage.innerHTML='<p class="preview-loading">正在读取内容…</p>';
 try{const r=await fetch(pathURL(a.path));if(!r.ok)throw new Error('文件暂时无法读取');if(selected!==a)return;
 if(kind==='text'){stage.innerHTML='<pre class="text-preview"></pre>';stage.firstChild.textContent=(await r.text()).slice(0,180000);return;}
 if(kind==='zip'){const b=new Uint8Array(await r.arrayBuffer());if(b.length>22*1024*1024)throw new Error('原包较大，请下载原包查看。');let expanded=0,count=0;zipFiles=fflate.unzipSync(b,{filter(f){expanded+=f.originalSize;count++;if(expanded>64*1024*1024||count>3000||!cleanPath(f.name))throw new Error('原包解压体积较大，请下载后查看。');return true;}});renderZip();return;}
 stage.innerHTML='<p class="preview-error">此格式可下载原文件查看。</p>';
 }catch(e){stage.innerHTML=`<p class="preview-error">${escape(e.message)}<br><a href="${escape(pathURL(a.path))}" target="_blank" rel="noopener">打开原文件 ↗</a></p>`;}}
function renderZip(){const stage=$('#stage'),files=zipFiles;if(!files)return;stage.innerHTML=`<div class="archive-preview"><div class="archive-heading">▤ 原包文件目录 <b>${Object.keys(files).filter(n=>!n.endsWith('/')).length}</b></div>${Object.entries(files).filter(([n])=>!n.endsWith('/')).map(([n,b])=>`<button class="archive-entry" data-entry="${escape(n)}"><span>${escape(n)}</span><small>${size(b.length)}</small></button>`).join('')}</div>`;}
$('#stage').addEventListener('click',e=>{if(e.target.closest('[data-back]')){renderZip();return;}const btn=e.target.closest('[data-entry]');if(!btn||!zipFiles)return;const name=btn.dataset.entry,b=zipFiles[name],stage=$('#stage');stage.innerHTML='<div class="archive-preview"><button class="entry-back" data-back>← 返回文件目录</button><p class="entry-name"></p><div id="entry-body"></div></div>';stage.querySelector('.entry-name').textContent=name;const kind=mime(name);if(kind==='text'||kind==='html'){const pre=document.createElement('pre');pre.className='text-preview';pre.textContent=new TextDecoder().decode(b).slice(0,180000);$('#entry-body').append(pre);}else if(kind==='image'){const img=document.createElement('img');img.alt=name;const ext=name.split('.').pop().toLowerCase(),type=ext==='svg'?'image/svg+xml':'image/'+(ext==='jpg'?'jpeg':ext);const blob=URL.createObjectURL(new Blob([b],{type}));img.src=blob;img.onload=()=>URL.revokeObjectURL(blob);$('#entry-body').append(img);}else $('#entry-body').textContent='此文件随原包下载，可在本地使用。';});
function open(a){selected=a;$('#detail-title').textContent='资产预览';$('#info').innerHTML=`<h3>${escape(a.title)}</h3><p>${escape(a.description||'仓库中保存的可复用素材。')}</p><div class="source-badges">${(a.tags||[]).map(t=>`<span>${escape(t)}</span>`).join('')}</div><dl><dt>保存位置</dt><dd>${a.snapshot&&!a.packed?"固定版本 · 上游源文件":"个人仓库 · 公开"}</dd><dt>素材类型</dt><dd>${escape(a.category)} · ${size(a.byteSize||0)}</dd>${a.author?`<dt>作者 / 来源</dt><dd>${escape(a.author)}</dd>`:''}<dt>许可与复用说明</dt><dd>${escape(a.license||'请查看原文件与来源中的许可说明')}</dd>${a.version?`<dt>版本</dt><dd>${escape(a.version)}</dd>`:''}</dl><a class="primary" href="${escape(a.snapshot&&!a.packed?a.downloadUrl:pathURL(a.path))}" download target="_blank" rel="noopener">${a.key?.startsWith("guide:")?"下载参考卡":"↓ 下载原包 / 文件"}</a><a class="secondary" href="${escape(a.snapshot&&!a.packed?a.sourceUrl:`https://github.com/${repo}/blob/main/${a.path.split('/').map(encodeURIComponent).join('/')}`)}" target="_blank" rel="noopener">查看仓库文件 ↗</a>${a.officialPage?`<a class="text-link" href="${escape(safeLink(a.officialPage))}" target="_blank" rel="noopener noreferrer">在 UI2V 查看原作 ↗</a>`:""}${a.licensePath&&cleanPath(a.licensePath)?`<a class="text-link" href="${escape(pathURL(a.licensePath))}" target="_blank" rel="noopener">查看许可文件 ↗</a>`:""}${a.sourceUrl&&(!a.snapshot||a.packed)?`<a class="text-link" href="${escape(safeLink(a.sourceUrl))}" target="_blank" rel="noopener">查看素材来源 ↗</a>`:''}`;if(!$('#detail').open)$('#detail').showModal();void content(a);}
function close(){selected=null;resizeObserver?.();resizeObserver=null;$('#stage').replaceChildren();$('#detail').close();}
$('#grid').addEventListener('click',e=>{const fav=e.target.closest('[data-fav]');if(fav){const k=fav.dataset.fav;favorites.has(k)?favorites.delete(k):favorites.add(k);try{localStorage.setItem('kelen-asset-favorites',JSON.stringify([...favorites]));}catch{}renderNav();if(favoritesOnly)render();else{const on=favorites.has(k);fav.classList.toggle('is-favorite',on);fav.textContent=on?'★':'☆';const item=assets.find(a=>key(a)===k);fav.setAttribute('aria-label',(on?'取消收藏 ':'收藏 ')+(item?.title||''));}return;}const btn=e.target.closest('[data-open]');if(btn){const a=assets.find(a=>key(a)===btn.dataset.open);if(a)open(a);}});
function reset(c='全部',col='',fav=false){facet='';limit=48;category=c;collection=col;favoritesOnly=fav;$('#search').value='';if($('#nav-menu').open)$('#nav-menu').close();renderNav();render();}
document.addEventListener('click',e=>{const f=e.target.closest('[data-facet]');if(f){facet=f.dataset.facet;limit=48;render();return;}const c=e.target.closest('[data-cat]');if(c){reset(c.dataset.cat);if(c.closest('.global-nav,.vault-hero,.collection-band'))window.scrollTo(0,0);}const col=e.target.closest('[data-collection]');if(col){reset('全部',col.dataset.collection);if(col.closest('.collection-band'))window.scrollTo(0,0);}});
$('#close').onclick=close;$('#detail').addEventListener('cancel',e=>{e.preventDefault();close();});$('#replay').onclick=()=>{if(selected)content(selected);};$('#fullscreen').onclick=()=>$('#stage').requestFullscreen?.();$('#refresh').onclick=()=>load();$('#search').oninput=$('#sort').onchange=()=>{limit=48;render();};$('#more').onclick=()=>{limit+=48;render();};$('#all').onclick=()=>reset();$('#home').onclick=()=>{reset();window.scrollTo(0,0);};$('#favorites').onclick=()=>reset('全部','',true);const drawer=$('#nav-menu');
$('#menu').onclick=()=>{drawer.showModal();$('#menu').setAttribute('aria-expanded','true');};
drawer.onclose=()=>$('#menu').setAttribute('aria-expanded','false');
drawer.onclick=e=>{if(e.target===drawer)drawer.close();};
$('#drawer-close').onclick=()=>drawer.close();
document.querySelector('[data-view=overview]').onclick=()=>{reset();window.scrollTo(0,0);};
document.querySelector('[data-view=favorites]').onclick=()=>{reset('全部','',true);window.scrollTo(0,0);};
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key==='k'){e.preventDefault();$('#search').focus();}});$('#export').onclick=()=>{const b=URL.createObjectURL(new Blob([JSON.stringify({repository:repo,assets},null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=b;a.download='我的数字资产目录.json';a.click();URL.revokeObjectURL(b);};void load();
})();
