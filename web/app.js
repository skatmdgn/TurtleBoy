'use strict';
const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d');
ctx.imageSmoothingEnabled=false;
const root='Unity_Origin/Assets/Resources/';
const images={}, sounds={};
const faces=['Cat','Dog','Frog','Monkey','Mouse','Snake'];
const actions=['up','down','left','right','fire','bomb','back'];
const defaults=['KeyW','KeyS','KeyA','KeyD','KeyZ','KeyX','Escape'];
const storage='TurtleBoy.v1';
let config={lang:'ko',sound:true,keys:defaults.slice(),clearCat:false};
try {
  const data=JSON.parse(localStorage.getItem(storage));
  if(data && offlineText[data.lang] && data.keys?.length===7) Object.assign(config,data);
} catch {}
function save(){ try {localStorage.setItem(storage,JSON.stringify(config));} catch {} }
let pack=offlineText, t=pack[config.lang];
let page='title',cursor=0,game,training=false,shield=false,wave=1,binding=false;
let running=false,music='',ready=false,buttons=[],time=0;
const held=new Set();
const fmt=n=>String(n).padStart(2,'0');
const key=i=>config.keys[i].replace(/^Key|^Digit/,'').toUpperCase();
const green='#50e568',gold='#ffbf00',white='#fff',blue='#65cdff';

function play(name) {
  const s=sounds[name];
  if(config.sound && running && s) {
    s.currentTime=0;
    s.play().catch(()=>{});
  }
}
function track() {
  const next=!config.sound||!running?'':page==='pause'?'Pause Theme':page==='game'?'Turtle Boy':"Let's Get Start";
  if(next===music) return;
  if(music) sounds[music].pause();
  music=next;
  if(music) sounds[music].play().catch(()=>{});
}
function help() {
  document.documentElement.lang=config.lang;
  const hints=page==='game'?
    [[key(0)+'/'+key(1),t.move],[key(2)+'/'+key(3),t.turn],[key(4)+' / '+t.click,t.actions[4]],[key(5),t.bomb],[key(6),t.pause]]:
    [['↑↓←→',t.choose],['ENTER / '+t.click,t.ok],['ESC',t.back]];
  const bar=document.querySelector('#help');
  bar.replaceChildren();
  for(const [k,d] of hints) {
    const span=document.createElement('span'), b=document.createElement('b');
    b.textContent=k;
    span.append(b,' '+d);
    bar.append(span);
  }
}
function show(name) {
  page=name;
  binding=false;
  cursor=0;
  buttons=[];
  held.clear();
  help();
  track();
}
function start(practice) {
  training=practice;
  game=new CatGame(training?wave:1);
  game.practice=training && shield;
  show('game');
}
function complete() {
  if(game.phase==='clear' && !training && !config.clearCat) {
    config.clearCat=true;
    save();
    play('Decision');
  }
}
function rows() {
  const toggle=b=>b?t.on:t.off;
  switch(page) {
    case 'title': return t.menu;
    case 'select': return [...t.names,t.back];
    case 'options': return [t.language,t.sound+'  '+toggle(config.sound),t.keys,t.back];
    case 'keys': return [...t.actions.map((s,i)=>s+'   '+(binding&&i===cursor?t.press:key(i))),t.reset,t.back];
    case 'practice': return ['< '+(wave===17?t.boss:t.wave+' '+fmt(wave))+' >',t.shield+'  '+toggle(shield),t.menu[0],t.back];
    case 'pause': return [t.resume,t.retry,t.quit];
    default: return [];
  }
}
function choose(dir=1) {
  play('Decision');
  switch(page) {
    case 'title': return show(['select','practice','options'][cursor]);
    case 'select':
      if(!cursor) start(false);
      else if(cursor===6) show('title');
      else play('Cancel');
      break;
    case 'options':
      if(cursor===0) {
        config.lang=config.lang==='ko'?'en':'ko';
        t=pack[config.lang];
        help();
      } else if(cursor===1) { config.sound=!config.sound; track(); }
      else return show(cursor===2?'keys':'title');
      save();
      break;
    case 'keys':
      if(cursor<7) binding=true;
      else if(cursor===7) {config.keys=defaults.slice();save();}
      else show('options');
      break;
    case 'practice':
      if(!cursor) wave=(wave-1+dir+17)%17+1;
      else if(cursor===1) shield=!shield;
      else if(cursor===2) start(true);
      else show('title');
      break;
    case 'pause':
      if(!cursor) show('game');
      else if(cursor===1) start(training);
      else show('title');
  }
}
function input(a) {
  if(!ready) return;
  running=true;
  track();
  if(binding) { if(a==='back') binding=false; return; }
  if(page==='game') {
    if(a==='back') show('pause');
    else if(a==='fire' && game.fire()) play('Shoot');
    else if(a==='bomb' && game.bomb()) {play('Decision');complete();}
    return;
  }
  if(a==='back') {
    play('Cancel');
    show(page==='pause'?'game':page==='keys'?'options':'title');
  } else if(a==='fire') choose();
  else if(['left','right','up','down'].includes(a)) {
    const d=a==='up'||a==='left'?-1:1;
    if(page==='practice' && cursor===0 && (a==='left'||a==='right')) return choose(d);
    const count=rows().length;
    const jump=page==='select' && (a==='up'||a==='down') && cursor<6 ? 3:1;
    cursor=(cursor+d*jump+count)%count;
    play('Cursor');
  }
}
function mapping(code) {
  const fixed={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',Enter:'fire',Escape:'back'};
  return fixed[code]||actions[config.keys.indexOf(code)];
}
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey) return;
  if(e.repeat) { if(mapping(e.code)) e.preventDefault(); return; }
  if(binding) {
    e.preventDefault();
    if(e.code==='Escape') {binding=false;return;}
    if(!/^(Key[A-Z]|Digit[0-9]|Space|ShiftLeft|ShiftRight)$/.test(e.code)) return;
    const other=config.keys.indexOf(e.code);
    if(other>=0) config.keys[other]=config.keys[cursor];
    config.keys[cursor]=e.code;
    binding=false;save();
    return;
  }
  const a=mapping(e.code);
  if(a) { e.preventDefault();held.add(e.code);input(a); }
});
window.addEventListener('keyup',e=>held.delete(e.code));
canvas.addEventListener('pointerdown',e=>{
  if(e.button!==0 || binding) return;
  if(page==='game') return input('fire');
  const r=canvas.getBoundingClientRect();
  const x=(e.clientX-r.left)*256/r.width, y=(e.clientY-r.top)*224/r.height;
  const hit=buttons.find(b=>Math.abs(x-b.x)<b.w/2 && Math.abs(y-b.y)<b.h/2);
  if(hit) {
    cursor=hit.i;
    if(page==='practice' && !cursor && x<128) return input('left');
    input('fire');
  }
});
const touch=new Map();
for(const b of document.querySelectorAll('button')) {
  b.onpointerdown=e=>{
    b.setPointerCapture(e.pointerId);
    touch.set(e.pointerId,b.dataset.btn);
    input(b.dataset.btn);
  };
  b.onlostpointercapture=e=>touch.delete(e.pointerId);
}
let pad=[];
function controls() {
  let p;
  try { p=navigator.getGamepads?.()?.[0]; } catch { /* Gamepad API disabled */ }
  const now=p?actions.filter((_,i)=>p.buttons[[12,13,14,15,0,1,9][i]]?.pressed ||
    (i<4 && p.axes[i<2?1:0]*(i%2?1:-1)>.55)):[];
  for(const a of now) if(!pad.includes(a)) input(a);
  pad=now;
  return new Set([...pad,...touch.values(),...[...held].map(mapping)]);
}
window.addEventListener('blur',()=>{
  held.clear(); touch.clear();
  if(page==='game') show('pause');
  running=false;track();
});

function rect(x,y,w,h,color) {
  ctx.fillStyle=color;
  ctx.fillRect(Math.round(x),Math.round(y),w,h);
}
function label(str,x,y,color=white,size=10,width=244) {
  ctx.font=size+'px '+(config.lang==='ko'?'Dot,monospace':'Arcade,monospace');
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.fillStyle=color;
  ctx.fillText(str,x,y,width);
}
function art(name,x,y,w,h=w,frame=0,sy=0,sw=16,sh=16) {
  ctx.drawImage(images[name],frame*sw,sy,sw,sh,Math.round(x-w/2),Math.round(y-h/2),w,h);
}
function stars(scroll) {
  const y=Math.round(scroll);
  ctx.drawImage(images.Space,0,y-240);
  ctx.drawImage(images.Space,0,y);
}
function menu(y,gap,size=12) {
  rows().forEach((s,i)=>{
    const cy=y+i*gap, active=cursor===i;
    if(active) {
      rect(36,cy-gap/2+1,184,gap-2,'#091d31');
      for(let n=0;n<4;n++) {
        rect(43+n,cy-3+n,1,7-2*n,gold);
        rect(213-n,cy-3+n,1,7-2*n,gold);
      }
    }
    label(s,128,cy,active?gold:white,size,154);
    buttons.push({i,x:128,y:cy,w:192,h:gap});
  });
}
function menus() {
  stars(Math.floor(time/50)%240);
  if(page==='title') {
    ctx.drawImage(images.Logo,46,10);
    art('Tboy',128,116+Math.round(Math.sin(time/320)*2),16,24,0,0,16,24);
    menu(145,21,13);
    label(t.safe,128,213,blue,8);
  } else if(page==='select') {
    label(t.select,128,18,gold,14);
    faces.forEach((f,i)=>{
      const x=50+i%3*78, y=i<3?59:147;
      if(cursor===i) ctx.drawImage(images.SelectBar,x-24,y-24);
      ctx.globalAlpha=i===0||i===cursor?1:.42;
      art(f,x,y,32,32,Math.floor(time/350)%2);
      ctx.globalAlpha=1;
      label(t.names[i],x,y+31,i===cursor?gold:i===0?white:'#8494ae',9);
      buttons.push({x,y:y+6,w:64,h:64,i});
    });
    label(cursor>0&&cursor<6?t.locked:config.clearCat?t.done:'',128,105,green);
    label(t.back,128,207,cursor===6?gold:white);
    buttons.push({x:128,y:207,w:140,h:24,i:6});
  } else if(page==='keys') {
    label(t.keys,128,15,green,13);
    menu(39,21,10);
  } else {
    label(page==='options'?t.menu[2]:t.menu[1],128,37,green,16);
    menu(80,29);
    if(page==='practice') label(t.noSave,128,204,blue,8);
  }
}
function drawGame(g) {
  if(g.phase==='exit') stars(g.scroll+(125-g.timer)/125*(464-g.scroll));
  else if(!g.cat) stars(g.scroll);
  for(const m of g.mobs) {
    if(m.age < -m.warning) continue;
    const blink=Math.floor(m.age*10)%2===0;
    if(m.age<0) ctx.globalAlpha=blink?.65:.25;
    const name=m.kind==='hunt'?'Mon2':m.kind==='aim'?'Mon4':'Mon6';
    art(name,m.x,m.y,m.size,m.size,Math.floor(g.tick/10)%2,m.size===32&&m.hp===1?16:0);
    if(m.carrier && blink) ctx.drawImage(images.SelectHighlight,Math.round(m.x)-11,Math.round(m.y)-11,22,22);
    ctx.globalAlpha=1;
  }
  if(g.item) art('Pow1',g.item.x,g.item.y,16);
  const c=g.cat;
  if(c && c.hp) {
    ctx.save();
    if(g.phase==='intro') ctx.globalAlpha=Math.max(0,1-g.timer/50);
    if(c.mode==='tell' && c.t%10<5 || c.guard%5>2) ctx.globalAlpha=.4;
    ctx.translate(Math.round(c.x),Math.round(c.y));
    if(c.tx<c.x0) ctx.scale(-1,1);
    art('Cat',0,0,64,64,Math.floor(g.tick/10)%2);
    ctx.restore();
    rect(48,17,160,3,'#442030');
    rect(48,17,c.hp*8,3,c.hp<=10?'#ff4254':green);
  }
  ctx.save();
  ctx.translate(Math.round(g.p.x),Math.round(g.p.y));
  ctx.rotate(g.p.a+Math.PI/2);
  if(g.inv%8>3) ctx.globalAlpha=.35;
  art('Tboy',0,0,16,24,0,0,16,24);
  ctx.restore();
  for(const s of [...g.shots,...g.red]) {
    const x=Math.round(s.x),y=Math.round(s.y);
    if(s.hot===false) art('Bullet',x,y,6,6,0,0,6,6);
    else {
      const color=s.hot?gold:'#ff3048';
      rect(x-2,y-3,4,6,color);rect(x-3,y-2,6,4,color);rect(x-1,y-1,2,2,white);
    }
  }
  label(t.life+' '+g.lives,32,8,green,9,60);
  label(t.bomb+' '+g.bombs,96,8,blue,9,60);
  label(t.shot+' '+fmt(16-g.shots.length),164,8,g.blocked?'#ff4254':g.shots.length===16?gold:white,9,65);
  label(g.cat?t.names[0]:fmt(Math.max(1,g.wave))+'/16',226,8,gold,9,52);
  if(training) label(t.practice+(g.practice?' + '+t.shield:''),128,216,blue,8);
  if(g.phase==='clear'||g.phase==='over') {
    rect(0,91,256,42,'#020619ed');
    label(t[g.phase],128,112,gold,16);
  }
  if(g.flash) rect(0,0,256,224,white);
  if(page==='pause') {
    rect(0,0,256,224,'#030812e8');
    label(t.pause,128,53,green,16);
    menu(97,28);
  }
}
let last=0,acc=0;
function frame(now) {
  time=now;
  const keys=controls();
  acc+=Math.min(100,now-last);
  last=now;
  while(acc>=20) {
    acc-=20;
    if(page==='game') {
      game.step(keys.has('right')-keys.has('left'),keys.has('up')-keys.has('down'));
      complete();
      if(game.timer<=0) {
        if(game.phase==='clear') show(training?'practice':'title');
        else if(game.phase==='over') start(training);
      }
    }
  }
  buttons=[];
  rect(0,0,256,224,'black');
  if(page==='game'||page==='pause') drawGame(game);
  else menus();
  requestAnimationFrame(frame);
}
async function init() {
  const files=['Logo','Space','SelectBar','SelectHighlight','Bullet','Player/Tboy','Player/Pow1',
    'Enemies/Mon2','Enemies/Mon4','Enemies/Mon6',...faces.map(f=>'Enemies/Boss/'+f)];
  for(const name of ['Decision','Cursor','Cancel','Shoot',"Let's Get Start",'Turtle Boy','Pause Theme']) {
    const music=['Turtle Boy','Pause Theme',"Let's Get Start"].includes(name);
    const s=sounds[name]=new Audio();
    s.preload='none';
    s.src=root+'Sounds/'+(music?'BGM/':'SFX/')+name+'.mp3';
    s.loop=music;
    s.volume=music?.38:.55;
  }
  if(location.protocol!=='file:') {
    try { pack=await (await fetch('web/text.json',{cache:'no-store'})).json(); }
    catch(err) { console.warn(err); }
  }
  t=pack[config.lang];
  await Promise.all(files.map(async file=>{
    const img=images[file.split('/').pop()]=new Image();
    img.src=root+'Images/'+file+'.png';
    await img.decode();
  }));
  await Promise.allSettled([document.fonts.load('12px Arcade'),document.fonts.load('12px Dot')]);
  ready=true;
  help();
  requestAnimationFrame(frame);
}
init().catch(err=>{console.error(err);label(t.missing,128,112);});
