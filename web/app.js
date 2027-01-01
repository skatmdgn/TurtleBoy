'use strict';
const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d');
ctx.imageSmoothingEnabled=false;
const root='Unity_Origin/Assets/Resources/';
const images={}, sounds={};
const faces=['Cat','Dog','Frog','Monkey','Mouse','Snake'];
const actions=['up','down','left','right','fire','bomb','back'];
const defaults=['KeyW','KeyS','KeyA','KeyD','KeyZ','KeyX','Escape'];
const storage='TurtleBoy.v1';
let config={scale:3,onPad:false,axes:[1,0],invert:[1,1],pad:[1,0,9],lang:'ko',sound:true,bgm:10,sfx:10,keys:defaults.slice(),clearCat:false,clearCatHard:false};
try {
  const data=JSON.parse(localStorage.getItem(storage));
  if(data && offlineText[data.lang] && data.keys?.length===7) Object.assign(config,data);
} catch {}
function save(){ try {localStorage.setItem(storage,JSON.stringify(config));} catch {} }
let pack=offlineText, t=pack[config.lang];
let difficulty='easy';
const clearKey=()=>difficulty==='hard'?'clearCatHard':'clearCat';
const clearedStage=i=>i===0 && config[clearKey()];
let page='title',cursor=0,game,training=false,shield=false,wave=1,binding=false;
let highlight=false,lockedUntil=0, paused=false, pauseStart=0;
let scale=1;
// Scale the backing buffer too. Fonts are rasterized at display resolution.
function resize() {
  if(!canvas.style) return;
  const ratio=window.devicePixelRatio||1;
  const touchUI=window.matchMedia('(pointer:coarse),(max-width:640px)').matches;
  const avail=Math.max(.25,Math.min(innerWidth/256,(innerHeight-(touchUI?158:70))/224));
  const wanted=config.scale===5?avail:Math.min(config.scale,avail);
  scale=Math.max(1,Math.floor(wanted*ratio+.0001));
  canvas.width=256*scale;
  canvas.height=224*scale;
  canvas.style.width=Math.min(256*scale/ratio,256*avail)+'px';
  ctx.setTransform(scale,0,0,scale,0,0);
  ctx.imageSmoothingEnabled=false;
}
window.addEventListener('resize',resize);
document.addEventListener?.('fullscreenchange',resize);
function resolution(n) {
  config.scale=n;
  if(n===5) document.documentElement.requestFullscreen?.().catch(()=>{});
  else if(document.fullscreenElement) document.exitFullscreen?.().catch(()=>{});
  resize();save();
}
let running=false,music='',ready=false,buttons=[],time=0;
const held=new Set();
const fmt=n=>String(n).padStart(2,'0');
const key=i=>config.keys[i].replace(/^Key|^Digit/,'').toUpperCase();
const green='#00a800',gold='#f8b800',white='#fcfcfc',blue='#65cdff';
// Title.unity: selBt0..5, anchored at the center of the 256x224 canvas.
const stages=[
  [192,104,'#004058'], [64,104,'#a81000'], [96,168,'#005800'],
  [160,168,'#503000'], [96,40,'#940084'], [160,40,'#008888']
];

function play(name) {
  const s=sounds[name];
  if(config.sound && running && s) {
    s.volume=.055*config.sfx;
    s.currentTime=0;
    s.play().catch(()=>{});
  }
}
function track() {
  const next=!config.sound||!running?'':paused?'Pause Theme':page==='game'?"Let's Get Start":'Turtle Boy';
  if(next) sounds[next].volume=.038*config.bgm;
  if(next===music) return;
  if(music) {
    sounds[music].pause();
    if(!paused || music==='Pause Theme') sounds[music].currentTime=0;
  }
  music=next;
  if(music) sounds[music].play().catch(()=>{});
}
function help() {
  document.documentElement.lang=config.lang;
  const hints=page==='game'?
    [[key(0)+'/'+key(1),t.move],[key(2)+'/'+key(3),t.turn],[key(4)+' / '+t.click,t.actions[4]],[key(5),t.bomb],[key(6),t.pause]]:
    [['↑↓←→',t.choose],['ENTER / '+t.click,t.ok],['ESC',t.back]];
  if(page==='game' && game.phase==='goal')
    hints.splice(2,2,[key(4)+' / ENTER / '+t.click,t.ok]);
  if(page==='pause') hints.splice(0,hints.length,['ESC',t.resume],['R',t.retry],['T',t.quit]);
  if(page==='title') hints.push(['X',t.practice],['B',t.resetProgress]);
  const middle=document.querySelector('[data-btn=back]');
  if(middle) middle.textContent=page==='title'?'X':'Ⅱ';
  const bar=document.querySelector('#help');
  bar.replaceChildren();
  for(const [k,d] of hints) {
    const span=document.createElement('span'), b=document.createElement('b');
    b.textContent=k;
    span.append(b,' '+d);
    if(page==='title' && (k==='X'||k==='B')) {
      span.onclick=()=>input(k==='X'?'practice':'resetProgress');
      span.className='practice';
    }
    if(page==='pause') {
      span.onclick=()=>pauseAction(k);
      span.className='practice';
    }
    bar.append(span);
  }
}
function pauseAction(k) {
  if(k==='R') start(training);
  else show(k==='T'?'title':'game');
}
function show(name) {
  if(name==='pause') { paused=true;pauseStart=time; }
  if(name==='title'||name==='game'||name==='practice') paused=false;
  page=name;
  highlight=false;
  lockedUntil=0;
  binding=false;
  cursor=(name==='difficulty' && difficulty==='hard') || (name==='select' && clearedStage(0))?1:0;
  if(name==='resetProgress') highlight=true;
  buttons=[];
  held.clear();
  help();
  track();
}
function start(practice) {
  training=practice;
  game=new CatGame(training?wave:1,difficulty);
  if(sounds["Let's Get Start"]) sounds["Let's Get Start"].currentTime=0;
  game.practice=training && shield;
  show('game');
}
function complete() {
  if(game.phase==='clear' && !training && !config[clearKey()]) {
    config[clearKey()]=true;
    save();
  }
}
function rows() {
  const toggle=b=>b?t.on:t.off;
  switch(page) {
    case 'title': return t.menu;
    case 'resetProgress': return [t.cancel,t.resetProgress];
    case 'difficulty': return [t.easy,t.hard,t.back];
    case 'select': return [...t.names,t.back];
    case 'options': return [...t.settings,t.back];
    case 'play': return [...t.sizes,t.full,t.language,t.pd,t.back];
    case 'audio': return [...t.audio,t.sound,t.back];
    case 'keys': return [...t.actions.map((s,i)=>s+'   '+(binding&&i===cursor?t.press:key(i))),t.reset,t.back];
    case 'practice': return ['< '+(wave===17?t.boss:t.wave+' '+fmt(wave))+' >',t.shield+'  '+toggle(shield),t.menu[0],'< '+t[difficulty]+' >',t.back];
    case 'pause': return [t.menu[1],t.retry,t.quit];
    default: return [];
  }
}
function choose(dir=1) {
  if(page==='select' && clearedStage(cursor)) return;
  play('Decision');
  switch(page) {
    case 'title': return show(cursor?'options':'difficulty');
    case 'resetProgress':
      if(cursor===1) {
        config.clearCat=config.clearCatHard=false;
        save();
      }
      return show('title');
    case 'difficulty':
      if(cursor===2) return show('title');
      difficulty=cursor?'hard':'easy';
      return show('select');
    case 'select':
      if(!cursor) start(false);
      else if(cursor===6) show('difficulty');
      else { lockedUntil=time+1000; play('Cancel'); }
      break;
    case 'options': return show(['play','audio','keys',paused?'pause':'title'][cursor]);
    case 'play':
      if(cursor<4) return resolution(cursor+2);
      if(cursor===6) return show('options');
      if(cursor===5) {config.onPad=!config.onPad;save();return;}
      config.lang=config.lang==='ko'?'en':'ko';
      t=pack[config.lang];
      help();save();
      break;
    case 'audio':
      if(cursor===3) return show('options');
      if(cursor===2) config.sound=!config.sound;
      else {
        const k=cursor?'sfx':'bgm';
        config[k]=Math.max(0,Math.min(10,config[k]+dir));
      }
      track();save();
      break;
    case 'keys':
      if(config.onPad && (cursor===0||cursor===3)) {
        config.invert[cursor?1:0]*=-1;save();
      } else if(cursor<7) binding=true;
      else if(cursor===7) {
        if(config.onPad) Object.assign(config,{axes:[1,0],invert:[1,1],pad:[1,0,9]});
        else config.keys=defaults.slice();
        save();
      }
      else show('options');
      break;
    case 'practice':
      if(!cursor) wave=(wave-1+dir+17)%17+1;
      else if(cursor===1) shield=!shield;
      else if(cursor===2) start(true);
      else if(cursor===3) difficulty=difficulty==='easy'?'hard':'easy';
      else show('title');
      break;
    case 'pause':
      if(!cursor) show('options');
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
    else if(a==='fire' && game.confirmClear()) {
      complete();
      play('Decision');
    } else if(a==='fire' && game.fire()) play('Shoot');
    else if(a==='bomb' && game.bomb()) {
      play('Decision');
      if(game.phase==='goal') help();
    }
    return;
  }
  if(page==='title' && (a==='practice'||a==='resetProgress')) return show(a);
  if(a==='back') {
    play('Cancel');
    show(page==='select'?'difficulty':page==='pause'?'game':['keys','play','audio'].includes(page)?'options':paused?'pause':'title');
  } else if(a==='fire') choose();
  else if(['left','right','up','down'].includes(a)) {
    highlight=true;
    const d=a==='up'||a==='left'?-1:1;
    if(page==='practice' && (cursor===0||cursor===3) && (a==='left'||a==='right')) return choose(d);
    const count=rows().length;
    if(page==='audio' && cursor<2 && (a==='left'||a==='right')) return choose(d);
    if(page==='play' && cursor<4 && (a==='left'||a==='right')) cursor^=1;
    else if(page==='select') {
      if(a==='left'||a==='right') {
        // Mouse / Snake, Dog / Cat, Frog / Monkey, Back.
        const row=[[4,5],[1,0],[2,3],[6]].find(r=>r.includes(cursor)).filter(i=>!clearedStage(i));
        cursor=row[(row.indexOf(cursor)+d+row.length)%row.length];
      } else {
        const links=a==='up'?[5,4,1,0,2,3,2]:[3,2,6,6,1,0,4];
        do { cursor=links[cursor]; } while(clearedStage(cursor));
      }
      lockedUntil=0;
    } else cursor=(cursor+d+count)%count;
    play('Cursor');
  }
}
function mapping(code) {
  if(page==='title' && code==='KeyX') return 'practice';
  if(page==='title' && code==='KeyB') return 'resetProgress';
  const fixed={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',Enter:'fire',Escape:'back'};
  return fixed[code]||actions[config.keys.indexOf(code)];
}
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey) return;
  if(page==='pause' && ['KeyR','KeyT'].includes(e.code) && !e.repeat) return pauseAction(e.code[3]);
  if(e.repeat) { if(mapping(e.code)) e.preventDefault(); return; }
  if(binding) {
    e.preventDefault();
    if(e.code==='Escape') {binding=false;return;}
    if(config.onPad) return;
    if(!/^(Key[A-Z]|Digit[0-9]|Space|ShiftLeft|ShiftRight)$/.test(e.code)) return;
    assignKey(e.code);
    return;
  }
  const a=mapping(e.code);
  if(a) { e.preventDefault();held.add(e.code);input(a); }
});
window.addEventListener('keyup',e=>held.delete(e.code));
function assignKey(code) {
  const other=config.keys.indexOf(code);
  if(other>=0) config.keys[other]=config.keys[cursor];
  config.keys[cursor]=code;
  binding=false;save();
}
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('pointerleave',()=>{highlight=false;});
canvas.addEventListener('pointermove',e=>{
  if(binding || page==='game' || e.pointerType==='touch') return;
  const r=canvas.getBoundingClientRect();
  const x=(e.clientX-r.left)*256/r.width, y=(e.clientY-r.top)*224/r.height;
  const hit=buttons.find(b=>Math.abs(x-b.x)<b.w/2 && Math.abs(y-b.y)<b.h/2);
  if(hit && (!highlight || cursor!==hit.i)) {cursor=hit.i;play('Cursor');lockedUntil=0;}
  highlight=!!hit;
  if(page==='audio' && hit && cursor<2 && e.buttons===1) volumeAt(x);
});
function volumeAt(x) {
  config[cursor?'sfx':'bgm']=Math.max(0,Math.min(10,(x-68)/12));
  track();save();
}
canvas.addEventListener('lostpointercapture',()=>{
  for(const code of held) if(code.startsWith('Mouse')) held.delete(code);
});
canvas.addEventListener('pointerdown',e=>{
  if(binding && !config.onPad) {
    assignKey('Mouse'+e.button);return;
  }
  if(binding) return;
  if(page==='game') {
    const code='Mouse'+e.button;
    held.add(code);
    canvas.setPointerCapture(e.pointerId);
    return input(mapping(code)||(e.button===0?'fire':''));
  }
  if(e.button!==0) return;

  const r=canvas.getBoundingClientRect();
  const x=(e.clientX-r.left)*256/r.width, y=(e.clientY-r.top)*224/r.height;
  const hit=buttons.find(b=>Math.abs(x-b.x)<b.w/2 && Math.abs(y-b.y)<b.h/2);
  if(hit) {
    cursor=hit.i;
    if(page==='audio' && cursor<2) {
      volumeAt(x);play('Cursor');return;
    }
    if(page==='practice' && !cursor && x<128) return input('left');
    input('fire');
  }
});
const touch=new Map();
for(const b of document.querySelectorAll('button')) {
  b.onpointerdown=e=>{
    b.setPointerCapture(e.pointerId);
    let action=b.dataset.btn;
    if(page==='title' && action==='back') action='practice';
    if(page==='title' && action==='bomb') action='resetProgress';
    touch.set(e.pointerId,action);
    input(action);
  };
  b.onlostpointercapture=e=>touch.delete(e.pointerId);
}
let pad=[], previousButtons=[];
function controls() {
  let p;
  try { p=navigator.getGamepads?.()?.[0]; } catch { /* Gamepad API disabled */ }
  const capturing=binding && config.onPad;
  if(p && capturing) {
    const axis=p.axes.findIndex(v=>Math.abs(v)>.8);
    const btn=p.buttons.findIndex((v,i)=>v.pressed && !pad.includes(actions[4+config.pad.indexOf(i)]));
    if(cursor<4 && axis>=0 || cursor>=4 && btn>=0) {
      const k=cursor<4?'axes':'pad', pos=cursor<4?(cursor<2?0:1):cursor-4;
      const id=cursor<4?axis:btn, prior=config[k].indexOf(id);
      if(prior>=0) config[k][prior]=config[k][pos];
      config[k][pos]=id;
      binding=false;save();
    }
  }
  const now=p?actions.filter((_,i)=>p.buttons[[12,13,14,15,...config.pad][i]]?.pressed ||
    (i<4 && p.axes[config.axes[i<2?0:1]]*config.invert[i<2?0:1]*(i%2?1:-1)>.55)):[];
  // Use physical button edges so holding B across a screen change cannot confirm a reset.
  const pressed=p?Array.from(p.buttons,b=>b.pressed):[];
  if(!binding && !capturing) {
    const title=page==='title', reset=page==='resetProgress';
    for(const a of now) if(!pad.includes(a) && (!(title||reset)||actions.indexOf(a)<4)) input(a);
    if(title||reset) {
      const shortcuts=title?['fire','resetProgress','practice']:['fire','back'];
      const i=shortcuts.findIndex((_,j)=>pressed[j]&&!previousButtons[j]);
      if(i>=0) input(shortcuts[i]);
      else if(pressed[9]&&!previousButtons[9]) input('back');
    }
  }
  previousButtons=pressed;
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
// Resolve glyph coverage once at the physical output size. Store only opaque
// foreground pixels so anti-aliased edges cannot turn into enlarged gray blocks.
const glyphs=new Map();
function label(str,x,y,color=white,size=10,width=244,latin=false) {
  const family=latin||config.lang==='en'?'Arcade':'Dot';
  const font=(size*scale)+'px '+family+',monospace';
  ctx.fillStyle=color;
  if(!canvas.style) { ctx.fillText(str,x,y,width);return; }
  const id=[str,font,color,width].join('|');
  let glyph=glyphs.get(id);
  if(!glyph) {
    glyph=document.createElement('canvas');
    glyph.width=Math.ceil(width*scale)+4;
    glyph.height=size*scale*2+4;
    const out=glyph.getContext('2d',{willReadFrequently:true});
    out.font=font;
    out.textBaseline='alphabetic';
    out.fillStyle=color;
    const met=out.measureText(str);
    const w=Math.min(width*scale,met.width);
    const baseline=(glyph.height+met.actualBoundingBoxAscent-met.actualBoundingBoxDescent)/2;
    out.fillText(str,Math.round((glyph.width-w)/2),Math.round(baseline),width*scale);
    const pixels=out.getImageData(0,0,glyph.width,glyph.height);
    const rgb=parseInt(color.slice(1),16);
    for(let i=3;i<pixels.data.length;i+=4) {
      pixels.data[i-3]=rgb>>16;
      pixels.data[i-2]=(rgb>>8)&255;
      pixels.data[i-1]=rgb&255;
      pixels.data[i]=pixels.data[i]>=112?255:0;
    }
    out.putImageData(pixels,0,0);
    if(glyphs.size>320) glyphs.clear();
    glyphs.set(id,glyph);
  }
  ctx.save();
  ctx.resetTransform();
  ctx.drawImage(glyph,Math.round(x*scale-glyph.width/2),Math.round(y*scale-glyph.height/2));
  ctx.restore();
}
function art(name,x,y,w,h=w,frame=0,sy=0,sw=16,sh=16) {
  ctx.drawImage(images[name],frame*sw,sy,sw,sh,Math.round(x-w/2),Math.round(y-h/2),w,h);
}
function stars(scroll) {
  const y=Math.round(scroll)-8;
  ctx.drawImage(images.Space,0,y-240);
  ctx.drawImage(images.Space,0,y);
}
function menu(y,gap,size=12) {
  rows().forEach((s,i)=>{
    const width=Math.min(154,Math.max(30,s.length*size));
    option(i,s,128,y+i*gap,width,size);
  });
}
// Unity UI coordinates below include the original RectTransform pivots.
function option(i,str,x,y,width,size=12,small=false,latin=false) {
  label(str,x,y,white,size,width,latin);
  if(highlight && cursor===i) {
    if(page==='keys' && i<7 && !(config.onPad && (i===0||i===3))) {
      ctx.save();
      ctx.translate(x,y+(i<4?-10:10));
      ctx.rotate(i<4?Math.PI/2:-Math.PI/2);
      art('Highlight',0,0,5);
      ctx.restore();
    } else if(y===208) art('Highlight',x-width/2-9,y,6);
    else art('Highlight',x-width/2-(small?7.5:12),y,small?5:8);
  }
  buttons.push({i,x,y,w:width+14,h:small?13:18});

}
function stageFrame(x,y,color) {
  ctx.drawImage(images.SelectBar,x-24,y-24);
  ctx.globalCompositeOperation='multiply';
  rect(x-24,y-24,48,48,color);
  ctx.globalCompositeOperation='source-over';
}
function menus() {
  if(page==='title') {
    ctx.drawImage(images.Logo,53,15);
    option(0,t.menu[0],128,138,70);
    option(1,t.menu[1],128,166,70);
    label(t.copyright,128,201,white,10,150,true);
  } else if(page==='resetProgress') {
    t.resetPrompt.split('\n').forEach((line,i)=>label(line,128,61+i*18,white,11,236));
    menu(128,30);
  } else if(page==='difficulty') {
    label(t.difficulty,128,44,white,16);
    menu(92,32);
  } else if(page==='select') {
    stages.forEach(([x,y,color],i)=>{
      stageFrame(x,y,color);
      if(clearedStage(i)) {
        label(t.done,x,y,gold,9,48,true);
        return;
      }
      if(highlight && cursor===i) ctx.drawImage(images.SelectHighlight,x-24,y-24);
      art(faces[i],x,y,24);
      buttons.push({x,y,w:48,h:48,i});
    });
    const lines=(time<lockedUntil?t.locked:t.select).split('\n');
    lines.forEach((line,i)=>label(line,128,104+(i-(lines.length-1)/2)*14,white,12,70));
    option(6,t.back,128,208,30,10,true);
  } else if(page==='practice') {
    label(t.practice,128,33,white,16);
    menu(68,27);
    label(t.noSave,128,204,white,8);
  } else {
    label(t.settings[['play','audio','keys'].indexOf(page)]||t.menu[1],128,18,white,14,90);
    if(page==='options') {
      t.settings.forEach((s,i)=>option(i,s,128,72+i*40,i===1?46:74));
    } else if(page==='play') {
      label(t.resol,128,53);
      [...t.sizes,t.full].forEach((s,i)=>{
        const x=i%2?172:84, y=i<2?67:81;
        rect(x-32,y-3,7,7,config.scale===i+2?white:'#7c7c7c');
        if(highlight && cursor===i) art('Highlight',x-39,y,5);
        label(s,x+6,y,white,8,52,i!==3);
        buttons.push({i,x,y,w:70,h:13});
      });
      label(t.lang,128,112);
      option(4,t.language,128,126,48,8,true);
      label(t.pd,128,157);
      option(5,config.onPad?t.pdTrue:t.pdFalse,128,172,86,8,true);
    } else if(page==='audio') {
      t.audio.forEach((s,i)=>{
        const y=94+54*i;
        label(s,128,y-16);
        rect(68,y-5,120,10,'#7c7c7c');
        rect(68,y-5,Math.round(12*config[i?'sfx':'bgm']),10,white);

        buttons.push({i,x:128,y,w:132,h:20});
      });
      option(2,t.sound+'  '+(config.sound?t.on:t.off),128,179,84,10);
    } else if(page==='keys') {
      label(t.du,128,48);label(t.lr,128,86);
      const order=[[184,62],[72,62],[72,100],[184,100],[72,138],[184,138],[128,176]];
      order.forEach(([x,y],i)=>{
        if(i>=4) label(t.actions[i],x,y-14);
        const inv=config.onPad && (i===0||i===3);
        const axis=i<2?0:1;
        const value=!config.onPad?key(i):inv?(config.invert[axis]<0?'■ ':'□ ')+t.inv:
          i<4?'Axis '+config.axes[axis]:'Button '+config.pad[i-4];
        const waiting=binding&&cursor===i;
        option(i,waiting?t.press:value,x,y,inv?46:74,8,true,!inv&&!waiting);
      });
      option(7,t.reset,203,208,52,10,true);
    }
    option(rows().length-1,t.back,128,208,30,10,true);
  }
}
function drawMob(g,m) {
  if(m.age < -m.warning) return;
  const blink=Math.floor(m.age*10)%2===0;
  if(m.age<0) ctx.globalAlpha=blink?.65:.25;
  const name=m.kind==='hunt'?'Mon2':m.kind==='aim'?'Mon4':'Mon6';
  // Mon6 has one cell per palette. Mon2/4 have two frames per palette.
  const frame=name==='Mon6'?0:Math.floor(g.tick/10)%2;
  ctx.save();
  const pad=m.size/2;
  const x=m.age<0?Math.max(pad,Math.min(256-pad,m.x)):m.x;
  const y=m.age<0?Math.max(pad,Math.min(224-pad,m.y)):m.y;
  ctx.translate(Math.round(x),Math.round(y));
  // Mon6Con translates in local Vector2.down. Canvas Y grows downward.
  ctx.rotate((m.a??Math.PI/2)-Math.PI/2);
  art(name,0,0,m.size,m.size,frame);
  ctx.restore();
  if(m.drop) {
    const side=m.size+6;
    ctx.globalAlpha=blink?1:.4;
    ctx.drawImage(images.SelectHighlight,Math.round(x)-side/2,Math.round(y)-side/2,side,side);
  }
  ctx.globalAlpha=1;
}
function drawBoss(c) {
  const rabbit=c.name==='Rabbit';
  const h=rabbit?24:16;
  // A hit takes priority over the Rabbit's special pose.
  const frame=c.guard>0 ? (rabbit?2:1) : (rabbit && c.mode==='jump'?1:0);
  art(c.name,0,0,64,h*4,frame,0,16,h);
}
function drawGame(g) {
  if(g.phase==='exit') stars(g.scroll+(1-g.timer/g.exitTicks)*(480-g.scroll));
  else if(!g.cat) stars(g.scroll);
  for(const m of g.mobs) drawMob(g,m);
  for(const item of g.items) art(item.type==='life'?'Pow2':'Pow1',item.x,item.y,16);
  const c=g.cat;
  if(c && c.hp) {
    ctx.save();
    if(g.phase==='intro') ctx.globalAlpha=Math.max(0,1-g.timer/50);
    if(!c.guard && c.mode==='tell' && c.t%10<5) ctx.globalAlpha=.4;
    ctx.translate(Math.round(c.x),Math.round(c.y));
    if(c.tx<c.x0) ctx.scale(-1,1);
    drawBoss(c);
    ctx.restore();
    rect(48,17,160,3,stages[0][2]);
    rect(48,17,Math.round(160*c.hp/c.maxHp),3,white);
  }
  if(g.phase==='goal'||g.phase==='clear') {
    const {x,y,size}=CatGame.goal;
    stageFrame(x,y,stages[0][2]);
    label(t.done,x,y,gold,9,size,true);
    if(g.onGoal || g.phase==='clear') ctx.drawImage(images.SelectHighlight,x-size/2,y-size/2);
  }
  ctx.save();
  ctx.translate(Math.round(g.p.x),Math.round(g.p.y));
  ctx.rotate(g.p.a+Math.PI/2);
  if(g.inv%8>3) ctx.globalAlpha=.35;
  art('Tboy',0,0,16,24,0,0,16,24);
  ctx.restore();
  // Tboy_Bullet = Bullet_0 even after reflection. Mon6_Bullet = Bullet_1.
  for(const s of g.shots) art('Bullet',s.x,s.y,6,6,0,0,6,6);
  for(const s of g.red) art('Bullet',s.x,s.y,6,6,1,0,6,6);
  if(page==='game') {
    label(t.life+' '+g.lives,32,8,g.recovery?gold:white,9,60);
    if(g.recovery) label('+1',32,20,gold,8,28,true);
    label(t.bomb+' '+g.bombs,96,8,white,9,60);
    label(t.shot+' '+fmt(16-g.shots.length),164,8,g.blocked||g.shots.length===16?gold:white,9,65);
    label(g.cat?t.names[0]:fmt(Math.max(1,g.wave))+'/16',226,8,white,9,52);
    if(training) label(t.practice+(g.practice?' + '+t.shield:''),128,216,white,8);
  }
  if(g.phase==='over') {
    label(t.over,128,112,gold,16);
  }
  if(g.flash) rect(0,0,256,224,white);
  if(page==='pause') {
    ctx.globalAlpha=Math.abs(1-((time-pauseStart)*.0014)%2);
    label(t.pause,128,98,white,14,74);
    ctx.globalAlpha=1;
    option(0,t.menu[1],128,126,70);
    if(cursor) option(cursor,cursor===1?t.retry:t.quit,128,176,94);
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
      const phase=game.phase, inside=game.onGoal;
      game.step(keys.has('right')-keys.has('left'),keys.has('up')-keys.has('down'));
      if(phase!=='goal' && game.phase==='goal') help();
      if(!inside && game.onGoal) play('Cursor');
      if(game.timer<=0) {
        if(game.phase==='clear') show(training?'practice':'title');
        else if(game.phase==='over') start(training);
      }
    }
  }
  buttons=[];
  rect(0,0,256,224,'black');
  if(page==='game'||paused) drawGame(game);
  if(page!=='game' && page!=='pause') menus();
  requestAnimationFrame(frame);
}
async function init() {
  const files=['Logo','Space','Highlight','SelectBar','SelectHighlight','Bullet','Player/Tboy','Player/Pow1','Player/Pow2',
    'Enemies/Mon2','Enemies/Mon4','Enemies/Mon6',...[...faces,'Rabbit'].map(f=>'Enemies/Boss/'+f)];
  for(const name of ['Decision','Cursor','Cancel','Shoot',"Let's Get Start",'Turtle Boy','Pause Theme']) {
    const music=['Turtle Boy','Pause Theme',"Let's Get Start"].includes(name);
    const s=sounds[name]=new Audio();
    s.preload='none';
    s.src=root+'Sounds/'+(music?'BGM/':'SFX/')+name+'.mp3';
    s.loop=music;
    s.volume=music?.38:.55;
  }
  if(location.protocol!=='file:') {
    try { pack=await (await fetch('web/text.json?v=10',{cache:'no-store'})).json(); }
    catch(err) { console.warn(err); }
  }
  t=pack[config.lang];
  await Promise.all(files.map(async file=>{
    const img=images[file.split('/').pop()]=new Image();
    img.src=root+'Images/'+file+'.png';
    await img.decode();
  }));
  await Promise.allSettled([document.fonts.load('12px Arcade'),document.fonts.load('12px Dot')]);
  resize();
  ready=true;
  help();
  requestAnimationFrame(frame);
}
const initialized=init().catch(err=>{console.error(err);label(t.missing,128,112);});
