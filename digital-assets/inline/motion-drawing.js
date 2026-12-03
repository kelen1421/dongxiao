(() => {
'use strict';
const scenes={
  'gsap-scrolltrigger':['固定滚动叙事','scroll',0,'indigo',6],
  'motion':['弹簧布局切换','cards',0,'indigo',4.3],
  'anime-js':['轮廓连续变形','shape',0,'plum',4.6],
  'barba-js':['幕布换页','transition',0,'peach',5],
  'swup':['错位淡入换页','transition',1,'sage',5],
  'view-transitions':['共享元素展开','cards',1,'blue',5],
  'lenis':['滚动惯性','scroll',1,'sage',5.5],
  'animate-css':['弹跳入场','entrance',0,'peach',3.9],
  'animista':['透视翻转入场','entrance',1,'plum',4.2],
  'hamburgers':['菜单图标变形','menu',0,'indigo',3.8],
  'loading-io-css':['环形渐隐加载','loader',0,'blue',2.5],
  'spinkit':['波形加载循环','loader',1,'sage',2.1],
  'codrops-text-trail':['文字延迟轨迹','type',0,'plum',5],
  'typed-js':['逐字输入与回删','type',1,'indigo',5.5],
  'remotion-transitions':['双镜头推拉','transition',2,'peach',5],
  'motion-canvas':['形状与标注编排','sequence',0,'sage',5.5],
  'theatre-js':['关键帧时间线','sequence',1,'plum',5.7],
  'three-js':['辉光环体转动','space',0,'night',5],
  'd3-observable':['排行榜换位','chart',0,'indigo',5.4],
  'scroll-driven-animations':['视口进度揭示','scroll',2,'blue',5.2],
  'curtains-js':['波面图像位移','space',1,'blue',5.2],
  'rough-notation':['手绘圈线标注','trace',0,'peach',4.1],
  'gl-transitions':['分片遮罩转场','transition',3,'plum',5],
  'the-book-of-shaders':['程序干涉纹理','space',2,'night',4.8],
  'css-motion-path':['沿轨迹移动','path',0,'indigo',4.4],
  'remotion-captions':['逐词字幕高亮','type',2,'sage',4.5],
  'chart-js':['折线逐点绘制','chart',1,'blue',4.8],
  'formkit-autoanimate':['列表让位与补位','cards',2,'sage',4.6],
  'react-spring-cards':['拖放卡片回弹','cards',3,'plum',4.9],
  'svg-artista':['先描线再填色','trace',1,'blue',4.8],
  'easings-net':['三种缓动对照','path',1,'peach',4.3],
  'paperjs-tadpoles':['柔性群体跟随','space',3,'sage',5.9],
  'twojs-gallery':['矢量形状编排','shape',1,'indigo',5],
  'css-transitions-interactive':['悬停缓入缓出','entrance',2,'blue',4.6],
  'animxyz':['列表错峰出现','entrance',3,'plum',4.3]
};
const palettes={
  indigo:['#e9ebff','#262b51','#514fc5','#b2b6f7','#fbfaff'],
  plum:['#f0e6f3','#462944','#985782','#d6afd3','#fff7fb'],
  peach:['#ffe7d4','#4f3028','#bf6245','#ecb699','#fff8ec'],
  sage:['#dfefe7','#203d39','#317e6b','#a6d2bb','#fbfff3'],
  blue:['#e1eff7','#213b50','#3e76a5','#a3cce0','#f6fcff'],
  night:['#172133','#e7efff','#b2a2ff','#78cee4','#35435f']
};
const TAU=Math.PI*2;
const clamp=(v,min=0,max=1)=>Math.min(max,Math.max(min,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const rise=(t,a,b)=>smooth((t-a)/(b-a));
const windowPulse=(t,a,b,c,d)=>rise(t,a,b)-rise(t,c,d);
const spring=t=>t<=0?0:t>=1?1:1-Math.exp(-6*t)*Math.cos(10.4*t);
const mix=(a,b,t)=>{const channel=k=>Math.round(lerp(parseInt(a.slice(k,k+2),16),parseInt(b.slice(k,k+2),16),clamp(t)));return 'rgb('+[channel(1),channel(3),channel(5)].join(',')+')'};

function create(canvas,id) {
  if(!Object.hasOwn(scenes,id))return null;
  const scene=scenes[id],ctx=canvas.getContext('2d');
  if(!ctx)return null;
const colors=palettes[scene?.[3]||'indigo'];
const [paper,ink,accent,tint,sheet]=colors;
function rect(x,y,w,h,color,r=0){if(w<=0||h<=0)return;ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,Math.min(r,w/2,h/2));ctx.fill()}
function dot(x,y,r,color){if(r<=0)return;ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()}
function line(points,color,width=2,closed=false){if(!points.length)return;ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);for(const p of points.slice(1))ctx.lineTo(p[0],p[1]);if(closed)ctx.closePath();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke()}
function fillPath(points,color){ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(...points[0]);points.slice(1).forEach(p=>ctx.lineTo(...p));ctx.closePath();ctx.fill()}
function label(value,x,y,size=12,color=ink,weight=600,align='left'){ctx.fillStyle=color;ctx.font=weight+' '+size+'px system-ui,-apple-system,"PingFang SC",sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(value,x,y)}
function segment(points,u){const n=points.length-1,v=clamp(u)*n,i=Math.min(Math.floor(v),n-1);return [...points.slice(0,i+1),[lerp(points[i][0],points[i+1][0],v-i),lerp(points[i][1],points[i+1][1],v-i)]]}
function clipped(x,y,w,h,draw,r=0){ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.clip();draw();ctx.restore()}
function transformed(x,y,angle,fn,scale=1){ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(scale,scale);fn();ctx.restore()}
function fade(alpha,draw){ctx.save();ctx.globalAlpha*=clamp(alpha);draw();ctx.restore()}
function poster(x,y,w,h,alt){clipped(x,y,w,h,()=>{rect(x,y,w,h,alt?tint:accent);dot(x+w*.72,y+h*.3,h*.22,alt?sheet:tint);fillPath([[x,y+h],[x+w*.38,y+h*.29],[x+w*.72,y+h],[x+w,y+h]],alt?accent:ink);fillPath([[x+w*.26,y+h],[x+w*.69,y+h*.5],[x+w,y+h]],alt?ink:sheet)},5)}
function cursor(x,y){fillPath([[x,y],[x+3,y+18],[x+7,y+12],[x+13,y+12]],ink);line([[x,y],[x+3,y+18],[x+7,y+12],[x+13,y+12],[x,y]],sheet,1)}
function sampleLine(x,y,w,h){rect(x,y,w,h,tint,h/2)}
const renderers={
  scroll(v,t){
    const d=v===1?(1-Math.cos(TAU*t))/2:windowPulse(t,.04,.53,.68,1);
    if(v===0){rect(34,15,252,120,sheet,10);poster(47,28,99,94,false);clipped(159,27,109,96,()=>{for(let i=0;i<5;i++){const y=35+i*42-d*82;label(['资料收集','结构梳理','界面试作','交互验证','发布归档'][i],163,y,12);sampleLine(164,y+12,67,3);sampleLine(164,y+18,94,3)}});rect(278,31,2,84,paper);rect(277,31+d*59,4,25,accent,2);return}
    if(v===1){clipped(62,14,196,124,()=>{rect(62,14,196,124,sheet);for(let i=0;i<6;i++){const y=21+i*35-d*74;rect(69,y,181,29,i%2?tint:paper,4);rect(76,y+5,24,19,i%2?accent:tint,3);sampleLine(107,y+8,67,4);sampleLine(107,y+17,101,2)}},9);return}
    rect(57,15,206,121,sheet,9);rect(67,23,186,4,paper,2);rect(67,23,186*d,4,accent,2);clipped(68,35,185,91,()=>{for(let i=0;i<4;i++){const y=35+i*36-d*45;fade(clamp((132-y)/34),()=>{rect(68,y,31,25,i%2?tint:accent,3);label(['项目概览','里程碑','设计交付','进度记录'][i],108,y+8,11);sampleLine(108,y+19,98,3)})}})
  },
  cards(v,t){
    const q=windowPulse(t,.06,.4,.62,.97);
    if(v===0){rect(37,36,246,79,sheet,11);const pos=t<.58?spring(clamp((t-.07)/.4)):1-spring(clamp((t-.60)/.37));rect(46+pos*107,45,113,61,accent,8);label('素材',104,76,16,mix(sheet,ink,pos),700,'center');label('项目',212,76,16,mix(ink,sheet,pos),700,'center');return}
    if(v===1){const x=lerp(45,32,q),y=lerp(66,18,q),w=lerp(69,255,q),h=lerp(50,115,q);rect(33,19,254,115,sheet,8);fade(1-q,()=>{label('作品集合',46,41,16);poster(123,66,69,50,true);poster(201,66,69,50,false)});poster(x,y,w,h,false);return}
    if(v===2){const orig=[0,1,2],after=[1,2,0];for(let i=0;i<3;i++){const y=23+38*lerp(orig[i],after[i],q);rect(58,y,204,31,sheet,5);dot(74,y+15,5,[accent,ink,tint][i]);label(['界面调整','组件整理','动效验证'][i],88,y+16,12);sampleLine(198,y+13,44,4)}return}
    transformed(164,75,-.1,()=>poster(-55,-40,110,80,true));transformed(159,76,.08,()=>poster(-55,-40,110,80,false));const drag=t<.50?rise(t,.06,.49):1-spring(clamp((t-.50)/.47));transformed(157+drag*64,73-Math.sin(drag*1.7)*16,drag*.28,()=>{rect(-57,-42,114,86,sheet,6);poster(-51,-36,102,72,true)})
  },
  shape(v,t){
    if(v===0){const points=[],q=(1-Math.cos(TAU*t))/2;for(let i=0;i<144;i++){const a=i*TAU/144,triangle=.53/Math.cos((a% (TAU/3)+TAU/3)%(TAU/3)-Math.PI/3),r=lerp(1,triangle,q)*47;points.push([160+Math.cos(a-Math.PI/2)*r,75+Math.sin(a-Math.PI/2)*r])}fillPath(points,accent);line(points,ink,2,true);return}
    for(let i=0;i<3;i++){const a=TAU*t+i*TAU/3,x=160+Math.cos(a)*72,y=75+Math.sin(a)*32;transformed(x,y,a,()=>{if(i===0)dot(0,0,17,accent);else if(i===1)rect(-16,-16,32,32,tint,4);else fillPath([[-18,13],[0,-18],[18,13]],ink)})}
  },
  transition(v,t){
    const q=windowPulse(t,.13,.46,.67,.97);
    clipped(43,18,234,115,()=>{poster(43,18,234,115,false);
      if(v===0){const reveal=t<.59?rise(t,.18,.43):1-rise(t,.72,.96);clipped(43,18,234*reveal,115,()=>poster(43,18,234,115,true));const band=windowPulse(t,.11,.21,.38,.47)+windowPulse(t,.68,.75,.90,.98);rect(43+234*reveal-band*15,18,band*27,115,ink)}
      if(v===1){poster(43-q*19,18,234,115,false);fade(q,()=>poster(43+(1-q)*23,18,234,115,true))}
      if(v===2){poster(43-q*234,18,234,115,false);poster(277-q*234,18,234,115,true);rect(275-q*234,18,3,115,sheet)}
      if(v===3){for(let i=0;i<12;i++){const f=clamp(q*1.55-i*.05);clipped(43+i*19.5,18,20,115*f,()=>poster(43,18,234,115,true))}}
    },8)
  },
  entrance(v,t){
    if(v===0){const p=clamp((t-.07)/.52),lift=Math.abs(Math.sin(p*Math.PI*3))*Math.pow(1-p,1.4)*49,exit=rise(t,.74,1);fade((1-exit)*clamp(p*5),()=>{rect(110,68-lift+exit*15,100,38,accent,9);label('已收藏',160,87-lift+exit*15,16,sheet,650,'center')});return}
    if(v===1){const q=windowPulse(t,.08,.45,.66,.97);ctx.save();ctx.translate(160,75);ctx.scale(Math.max(.025,q),1);poster(-51,-43,102,86,true);ctx.restore();return}
    if(v===2){const q=windowPulse(t,.19,.41,.61,.88);rect(83,49-q*7,154,54,mix(sheet,accent,q),12);label('查看预览',160,76-q*7,17,mix(ink,sheet,q),680,'center');cursor(lerp(251,206,q),lerp(116,83,q));return}
    for(let i=0;i<4;i++){const q=windowPulse(t,.04+i*.055,.32+i*.055,.64+i*.045,.84+i*.045);fade(q,()=>transformed(69+i*61,75+(1-q)*23,(1-q)*.18,()=>{rect(-22,-27,44,54,i%2?tint:accent,6);line([[-12,1],[-4,6],[11,-6]],i%2?accent:sheet,3)}))}
  },
  menu(v,t){
    const q=windowPulse(t,.09,.42,.61,.91);
    rect(116,30,88,88,accent,20);for(const sign of [-1,1])transformed(160,75+sign*(1-q)*13,sign*q*Math.PI/4,()=>line([[-21,0],[21,0]],sheet,4));fade(1-q,()=>line([[139+q*18,75],[181-q*18,75]],sheet,4))
  },
  loader(v,t){
    if(v===0){for(let i=0;i<12;i++){const a=TAU*i/12,b=TAU*(i/12-t),x=159+Math.sin(a)*33,y=75-Math.cos(a)*33;dot(x,y,3.8+1.4*Math.pow(.5+.5*Math.cos(b),4),mix(tint,accent,Math.pow(.5+.5*Math.cos(b),2)))}return}
    for(let i=0;i<7;i++){const k=.5+.5*Math.sin(TAU*t-i*.7),h=16+k*k*47;rect(103+i*17,75-h/2,11,h,mix(tint,accent,k),5)}
  },
  type(v,t){
    if(v===0){for(let i=7;i>=0;i--){const a=TAU*t-i*.115,x=158+Math.sin(a)*57,y=75+Math.cos(2*a)*18;fade(1-i*.105,()=>label('Trace',x,y,30,i?mix(tint,accent,.38):ink,730,'center'))}return}
    if(v===1){const phrase='绘制一条轨迹',u=t<.65?rise(t,.04,.62):1-rise(t,.77,.99),s=phrase.slice(0,Math.floor(u*phrase.length+.001));rect(33,36,254,77,ink,9);label('›',49,75,22,tint);label(s,70,75,20,sheet,600);if(Math.cos(t*TAU*6)>-.3)rect(71+ctx.measureText(s).width,63,2,24,tint);return}
    rect(26,37,268,78,ink,9);const words=['界面','跟着','时间','展开'],active=Math.min(3,Math.floor(t*4));for(let i=0;i<4;i++){const x=59+i*64;if(i===active)rect(x-26,61,53,30,tint,6);label(words[i],x,76,16,i===active?ink:sheet,630,'center')}
  },
  sequence(v,t){
    const q=windowPulse(t,.08,.55,.66,.98);
    if(v===0){const x=lerp(78,198,q);line([[66,85],[245,85]],tint,2);dot(x,85,17,accent);const u=rise(q,.45,1);fade(u,()=>{line([[x,67],[x+10,47],[x+40,47]],ink,1.6);label('目标',x+25,35,12)});return}
    rect(43,20,234,79,sheet,7);const eased=clamp(t*3),p=t<.75?Math.floor(t*4):2;const keys=[[71,76],[120,44],[210,72],[242,43]];const h=t<.75?smooth(t*4-p):1-rise(t,.75,1);let x,y;if(t>=.75){x=lerp(keys[0][0],keys[3][0],h);y=lerp(keys[0][1],keys[3][1],h)}else{x=lerp(keys[p][0],keys[p+1][0],h);y=lerp(keys[p][1],keys[p+1][1],h)}line(keys,tint,1.4);dot(x,y,8,accent);line([[64,119],[256,119]],ink,1.4);for(let i=0;i<4;i++)transformed(64+i*64,119,.785,()=>rect(-4,-4,8,8,accent));rect(64+t*192,108,2,22,ink)
  },
  space(v,t){
    const a=t*TAU;
    if(v===0){for(let i=0;i<13;i++){const theta=i*TAU/13,pts=[];for(let j=0;j<=48;j++){const u=j*TAU/48,rr=47+14*Math.cos(u),xx=rr*Math.cos(theta+a),yy=14*Math.sin(u),zz=rr*Math.sin(theta+a);pts.push([160+xx,76+yy*.82+zz*.54])}ctx.save();ctx.shadowBlur=7;ctx.shadowColor=accent;line(pts,mix(tint,accent,.5+.5*Math.sin(theta+a)),1.5);ctx.restore()}return}
    if(v===1){const x=53,w=214,n=54;for(let i=0;i<n;i++){const u=i/n,offset=Math.sin(u*8+a)*8+Math.sin(u*15-a)*3;clipped(x+w*u,21+offset,w/n+.4,106,()=>poster(x,21+offset,w,106,false))}return}
    if(v===2){for(let j=0;j<19;j++){const pts=[];for(let i=0;i<=72;i++){const x=i/72,phase=x*7+a,amp=Math.sin(x*Math.PI);pts.push([22+x*276,26+j*5.6+amp*(9*Math.sin(phase+j*.22)+6*Math.sin(phase*1.2-j*.33))])}line(pts,mix(tint,accent,j/18),1.4)}return}
    for(let k=0;k<8;k++){const points=[];for(let i=0;i<18;i++){const b=a-i*.035+k*.60,x=158+Math.sin(b*(k%2+1))*(63+k*2)+Math.cos(b*(k%2+1))*i*1.4,y=75+Math.cos(2*b+k*.37)*(23+k*.9);points.push([x,y])}for(let i=points.length-1;i>0;i--)line([points[i],points[i-1]],i>8?tint:accent,2.6*(1-i/20));dot(...points[0],3.8,ink)}
  },
  chart(v,t){
    if(v===0){const q=windowPulse(t,.13,.47,.62,.96),a=[.92,.65,.4],b=[.60,.87,.47];for(let i=0;i<3;i++){const y=39+35*(i===0?q:i===1?1-q:2),value=lerp(a[i],b[i],q);label(['资料','素材','组件'][i],40,y,11);rect(75,y-8,174*value,17,[accent,ink,tint][i],3);label(String(Math.round(value*100)),81+174*value,y,11,ink,630)}return}
    const pts=[[45,113],[78,87],[111,92],[144,56],[177,69],[211,43],[244,49],[276,32]];for(let y=34;y<=115;y+=26)line([[45,y],[277,y]],tint,1);const u=rise(t,.03,.79)*(1-rise(t,.88,1));line(segment(pts,u),accent,3.4);for(let i=0;i<pts.length&&i<=(pts.length-1)*u;i++)dot(...pts[i],3.3,ink)
  },
  trace(v,t){
    const u=rise(t,.04,.62),alpha=1-rise(t,.84,1);if(v===0){label('设计细节',160,74,27,ink,700,'center');const pts=[];for(let i=0;i<=100;i++){const a=-1.68+TAU*1.03*i/100;pts.push([160+(68+1.4*Math.sin(6*a))*Math.cos(a),74+(24+1.2*Math.sin(5*a))*Math.sin(a)])}fade(alpha,()=>line(segment(pts,u),accent,2.6));return}
    const p=[[115,75],[143,42],[177,42],[205,75],[160,119],[115,75],[205,75],[177,42],[160,119],[143,42],[115,75]];fade(rise(t,.56,.83)*alpha,()=>fillPath(p.slice(0,5),tint));fade(alpha,()=>line(segment(p,u),ink,2.7))
  },
  path(v,t){
    if(v===0){const pts=[];for(let i=0;i<=120;i++){const a=i/120*TAU;pts.push([160+89*Math.sin(a),75+33*Math.sin(2*a)])}line(pts,tint,2);for(let i=5;i>=0;i--){const a=(t-i*.012)*TAU;dot(160+89*Math.sin(a),75+33*Math.sin(2*a),7-i*.8,i?mix(tint,accent,1-i/6):ink)}return}
    const q=t<.5?clamp((t-.035)/.43):1-clamp((t-.53)/.43);for(let i=0;i<3;i++){const y=39+i*34,v=i===0?q:i===1?1-(1-q)**3:q**3;label(['匀速','缓出','缓入'][i],41,y,11);line([[88,y],[267,y]],tint,2);dot(88+179*v,y,7.5,[ink,accent,'#a16d50'][i])}
  }
};

  function paint(progress){
    const width=canvas.width,height=canvas.height,scale=Math.min(width/320,height/150);
    if(!scale)return;
    ctx.setTransform(1,0,0,1,0,0);
    ctx.fillStyle=paper;ctx.fillRect(0,0,width,height);
    ctx.translate((width-320*scale)/2,(height-150*scale)/2);ctx.scale(scale,scale);
    renderers[scene[1]](scene[2],progress);
  }
  return {paint,scene,paper,ink,accent};
}
globalThis.VaultMotionArtwork={create,has:id=>Object.hasOwn(scenes,id)};
})();
