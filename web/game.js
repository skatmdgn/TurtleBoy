'use strict';
// Simulation runs at 50 Hz. Coordinates and velocities use pixels and seconds.
const CatGame = (() => {
  // One bit per opaque PNG pixel, low bit on the left. tests/pixels.js checks the sheets.
  const masks={
    Tboy0:[960,2016,2016,2016,2016,2016,2016,2016,16380,32766,32766,32766,65535,65535,65535,32766,8184,8184,8184,8184,8184,7800,7800,32382],
    Bullet0:[12,30,63,63,30,12],
    Pow10:[16380,32766,65535,65535,65535,65535,65535,65535,65535,65535,65535,65535,65535,65535,32766,16380],
    Cat0:[16386,24582,28686,30750,32766,32766,32766,32766,32766,65535,65535,65535,32766,16380,4080,960],
    Cat1:[16386,24582,28686,30750,32766,32766,32766,32766,32766,65535,65535,65535,32766,16380,4080,960],
    Mon60:[50115,59367,32766,16380,8184,16380,16380,16380,32766,32766,65535,65535,65535,65535,65535,30750],
    Mon20:[26646,64575,64575,65151,65535,32766,32766,16380,16380,16380,16380,16380,8184,4080,2016,576],
    Mon21:[3504,8184,16380,32766,32766,32766,16380,16380,16380,16380,16380,16380,8184,4080,2016,576],
    Mon40:[384,2016,4080,8184,16380,32766,57339,40953,8184,16380,16380,32766,31710,61839,57351,49155],
    Mon41:[384,2016,4080,8184,16380,32766,57339,40953,8184,8184,16380,16380,16380,15804,14364,12300],
  };
  const modes={
    easy:{turn:225,move:92,respawn:150,bombs:1,lifeRate:.12,bombRate:.20,
      warning:1.6,hunt:.68,pair:20,aim:35,red:96,bossRed:104,
      hp:16,spread:30,tell:65,repeat:50,lunge:176},
    hard:{turn:180,move:84,respawn:100,bombs:0,lifeRate:.10,bombRate:.15,
      warning:1.4,hunt:1.2,pair:8,aim:27,red:148,bossRed:148,
      hp:20,spread:24,tell:58,repeat:42,lunge:212}
  };
  // Sample both sprites on the game's logical pixel grid, using the drawing transforms.
  function sprite(o,bits,angle=0,zoom=1,flip=false) {
    const w=bits===masks.Bullet0?6:16;
    const cos=Math.cos(angle),sin=Math.sin(angle);
    return {x:Math.round(o.x),y:Math.round(o.y),bits,w,h:bits.length,
      dx:Math.ceil((Math.abs(cos)*w+Math.abs(sin)*bits.length)*zoom/2),
      dy:Math.ceil((Math.abs(sin)*w+Math.abs(cos)*bits.length)*zoom/2),
      cos:cos/zoom,sin:sin/zoom,flip};
  }
  function solid(s,x,y) {
    const dx=x+.5-s.x,dy=y+.5-s.y;
    const u=Math.floor(s.w/2+(s.flip?-1:1)*(s.cos*dx+s.sin*dy));
    const v=Math.floor(s.h/2+s.cos*dy-s.sin*dx);
    return u>=0 && u<s.w && (s.bits[v] & (1<<u));
  }
  function overlap(a,b) {
    const left=Math.max(0,a.x-a.dx,b.x-b.dx),right=Math.min(256,a.x+a.dx,b.x+b.dx);
    const top=Math.max(0,a.y-a.dy,b.y-b.dy),bottom=Math.min(224,a.y+a.dy,b.y+b.dy);
    if(left>=right) return false;
    for(let y=top;y<bottom;y++) for(let x=left;x<right;x++)
      if(solid(a,x,y) && solid(b,x,y)) return true;
    return false;
  }
  const turtle=p=>sprite(p,masks.Tboy0,p.a+Math.PI/2);
  const bullet=s=>sprite(s,masks.Bullet0);

  const dt = .02, rad = Math.PI / 180;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const aim = (a,b) => Math.atan2(b.y-a.y,b.x-a.x);
  const move = (o,angle,v) => {
    o.x += Math.cos(angle)*v*dt;
    o.y += Math.sin(angle)*v*dt;
  };
  // Each row: behavior, entry side, count, Unity speed, spacing, start delay.
  const easyWaves = [
    [['line','top',3,5]],
    [['line','left',4,5]],
    [['big','top',3,4,.75]],
    [['hunt','top',2,3,.9]],
    [['line','bottom',4,4.5]],
    [['aim','top',3,5,.8]],
    [['pair','right',3,6,.85]],
    [['hunt','left',2,3.5,1]],
    [['line','top',6,7]],
    [['line','right',3,6],['aim','top',2,5,.85,1.8]],
    [['big','bottom',3,4.5,.8]],
    [['line','left',5,7],['line','right',4,7,0,1.55]],
    [['hunt','right',2,3.5,.85],['aim','top',3,5,.8,1.5]],
    [['line','top',6,8],['line','left',4,7,0,1.35]],
    [['pair','bottom',3,6,.85]],
    [['line','top',6,8],['hunt','left',2,4,.8,1.3],['aim','right',2,5,.9,2.6]]
  ];
  const hardWaves = [
    [['line','top',8,6]],
    [['line','left',8,7]],
    [['big','top',5,5,.65]],
    [['hunt','top',3,3.5,.65]],
    [['line','bottom',7,6]],
    [['aim','top',5,5,.55]],
    [['pair','right',6,8,.55]],
    [['hunt','left',5,4,.45]],
    [['line','top',12,9]],
    [['line','right',8,8],['aim','top',3,5,.5,1.4]],
    [['big','bottom',6,6,.65]],
    [['line','left',7,8],['line','right',7,8,0,1.1]],
    [['hunt','right',4,4,.55],['aim','top',4,6,.6,1]],
    [['line','top',8,10],['line','left',7,10,0,.9]],
    [['pair','bottom',8,8,.55]],
    [['line','top',10,10],['hunt','left',3,4,.55,1],['aim','right',3,6,.65,2]]
  ];
  function row([kind,side,count,speed,spacing=0,delay=0],mode=modes.easy) {
    const size = kind==='big'?32:16;
    const vertical = side==='top'||side==='bottom';
    const warning = side==='bottom'?mode.warning:1;
    const edge=size===32?-24:-16;
    return Array.from({length:count}, (_,i) => {
      const lane = Math.floor((i+.5)*(vertical?256:224)/size/count);
      return {
        x:vertical?(lane+.5)*size:side==='left'?edge:256-edge,
        y:vertical?(side==='top'?edge:224-edge):(lane+.5)*size,
        a:{top:90,bottom:-90,left:0,right:180}[side]*rad,
        size, hp:size/16, speed:speed*16, kind, side,
        warning,
        age:-warning-delay-spacing*i
      };
    });
  }
  function bounce(s) {
    s.x+=s.vx*dt;
    s.y+=s.vy*dt;
    for (const [key,max] of [['x',256],['y',224]]) {
      if (s[key]<s.r || s[key]>max-s.r) {
        s[key]=2*clamp(s[key],s.r,max-s.r)-s[key];
        s['v'+key]*=-1;
        s.hot=true;
      }
    }
  }
  const hull=[[2,12],[3,11],[7,4],[8,0],[8,-3],[7,-12]];
  function spawn() { return {x:128,y:176,a:-Math.PI/2}; }

  class Game {
    // StageCat.unity: Clear at (0,4), SelectBar 3x3 world units.
    static goal=Object.freeze({x:128,y:48,size:48});
    static masks=masks;
    static formation(spec) { return row(spec); }
    constructor(wave=1,difficulty='easy',random=Math.random) {
      this.difficulty=difficulty;
      this.rules=modes[difficulty];
      this.random=random;
      this.items=[];
      this.phase='waves';
      this.p=spawn();
      this.lives=3;
      this.bombs=this.rules.bombs;
      this.wave=Math.max(0,wave-1);
      this.timer=75;
      this.tick=0;
      this.scroll=0;
      this.recovery=this.inv=this.cool=this.flash=this.blocked=0;
      this.mobs=[];
      this.clear();
      if (wave===17) this.transition();
    }
    clear() { this.shots=[]; this.red=[]; }
    get active() { return this.phase==='waves'||this.phase==='boss'; }
    fire() {
      if (!this.active || this.cool) return false;
      if (this.shots.length>=16) { this.blocked=10; return false; }
      const {x,y,a}=this.p, dx=Math.cos(a), dy=Math.sin(a);
      this.shots.push({x:x+10.96*dx,y:y+10.96*dy,vx:160*dx,vy:160*dy,r:2.72,hot:false});
      this.cool=10;
      return true;
    }
    fan(o,a,n,gap) {
      for(let i=0;i<n && this.red.length<(this.cat?12:8);i++)
        this.red.push({x:o.x,y:o.y,r:2.72,a:a+(i-(n-1)/2)*gap*rad});
    }
    pair(m) {
      // Local Pos1/Pos2 = (+/-0.3,-0.3), Z = +/-10 degrees, 16 px per unit.
      const ahead=4.8, dx=Math.cos(m.a), dy=Math.sin(m.a);
      for(const side of [1,-1]) {
        this.fan({x:m.x+ahead*(dx+side*dy),y:m.y+ahead*(dy-side*dx)},
          m.a-side*10*rad,1,0);
      }
    }
    rollDrop() {
      const roll=this.random();
      const {lifeRate,bombRate}=this.rules;
      return roll<lifeRate?'life':roll<lifeRate+bombRate?'bomb':null;
    }
    remove(m) {
      m.hp=0;
      if(!m.drop) return;
      // Warning sprites are drawn at the edge, before their centers enter the field.
      const pad=m.age<0?m.size/2:8;
      this.items.push({x:clamp(m.x,pad,256-pad),y:clamp(m.y,pad,224-pad),type:m.drop});
      m.drop=null;
    }
    scrollItems() {
      if(!this.items.length) return;
      const player=turtle(this.p);
      this.items=this.items.filter(item=>{
        item.y+=48*dt;
        if(Math.round(item.y)>=232) return false;
        if(!overlap(player,sprite(item,masks.Pow10))) return true;
        if(item.type==='life') {
          this.lives++;
          this.recovery=65;
        } else this.bombs=Math.min(2,this.bombs+1);
        return false;
      });
    }
    bomb() {
      if(!this.active || !this.bombs) return false;
      this.bombs--;
      this.clear();
      this.inv=Math.max(this.inv,50);
      this.flash=5;
      if(this.cat) this.damage(3);
      for(const m of this.mobs) if(m.age>=-m.warning) this.remove(m);
      this.mobs=this.mobs.filter(m=>m.hp);
      return true;
    }
    damage(n) {
      const c=this.cat;
      if(c.guard && n===1) return;
      c.guard=20;
      c.hp=Math.max(0,c.hp-n);
      if(!c.hp) {
        this.phase='goal';
        this.clear();
        this.inv=this.cool=this.blocked=0;
      }
    }
    get onGoal() {
      const {x,y,size}=Game.goal;
      return this.phase==='goal' && Math.abs(this.p.x-x)<=size/2 && Math.abs(this.p.y-y)<=size/2;
    }
    confirmClear() {
      if(!this.onGoal) return false;
      this.finish('clear');
      return true;
    }
    finish(phase) {
      this.phase=phase;
      this.timer=100;
      this.clear();
    }
    die() {
      if(this.inv || !this.active || this.practice) return;
      this.clear();
      if(--this.lives===0) return this.finish('over');
      this.p=spawn();
      this.inv=this.rules.respawn;
      this.bombs=Math.max(this.rules.bombs,this.bombs);
      this.cool=0;
    }
    transition() {
      this.phase='exit';
      this.exitTicks=125;
      this.timer=this.exitTicks;
    }
    field() {
      if(!this.mobs.length) {
        if(this.wave===16) {
          if(!this.items.length) this.transition();
          return;
        }
        if(--this.timer>0) return;
        const waves=this.difficulty==='hard'?hardWaves:easyWaves;
        this.mobs=waves[this.wave++].flatMap(spec=>row(spec,this.rules));
        for(const m of this.mobs) m.drop=this.rollDrop();
        this.timer=this.wave%4===0?80:53;
      }
      for(const m of this.mobs) {
        m.age+=dt;
        if(m.age<0) continue;
        if(m.kind==='hunt' && m.age<this.rules.hunt) m.a=aim(m,this.p);
        if(m.kind==='aim'||m.kind==='pair') {
          // Advance from the offscreen spawn to the firing line.
          if(!m.entered && (m.x<8||m.x>248||m.y<8||m.y>216)) {
            move(m,m.a,m.speed);
            continue;
          }
          if(!m.entered) {
            m.entered=true;
            m.wait=0;
            m.x=clamp(m.x,8,248); m.y=clamp(m.y,8,216);
          }
          if(m.kind==='pair' && m.wait===this.rules.pair) this.pair(m);
          if(m.kind==='aim' && m.wait===this.rules.aim) this.fan(m,aim(m,this.p),1,0);
          if(++m.wait<=(m.kind==='pair'?75:67)) continue;
        }
        move(m,m.a,m.speed);
        const edge=m.size===32?24:8;
        if(m.x>=0 && m.x<=256 && m.y>=0 && m.y<=224) m.entered=true;
        if((m.entered && (Math.abs(m.x-128)>128+edge || Math.abs(m.y-112)>112+edge)) || m.age>10) m.hp=0;
      }
    }
    // Lock the destination before the tell. A second lunge always crosses the arena.
    change(mode) {
      const c=this.cat;
      c.mode=mode;
      c.t=0;
      c.x0=c.x;
      c.y0=c.y;
      if(mode==='stalk') {
        c.tx=c.attack%2?232:24;
        c.ty=24;
      } else if(mode==='tell') {
        c.tx=c.x<128?232:24;
        c.ty=c.y<112?200:24;
        if(!c.repeat && c.attack%2===0 && Math.hypot(c.x-this.p.x,c.y-this.p.y)>.16) {
          const a=aim(c,this.p);
          c.tx=clamp(this.p.x+48*Math.cos(a),32,224);
          c.ty=clamp(this.p.y+48*Math.sin(a),32,192);
        }
      }
    }
    boss() {
      const c=this.cat;
      if(c.guard) c.guard--;
      c.t++;
      if(c.mode==='stalk') {
        const k=c.t/(105+15*(c.attack%3));
        c.x=c.x0+(c.tx-c.x0)*k;
        c.y=c.y0+(c.ty-c.y0)*k;
        if(k>=1) { this.fan(c,aim(c,this.p),3,this.rules.spread); this.change('tell'); }
      } else if(c.mode==='tell') {
        if(c.t>=(c.repeat?this.rules.repeat:this.rules.tell)) this.change('lunge');
      } else if(c.mode==='lunge') {
        const d=Math.hypot(c.tx-c.x,c.ty-c.y);
        if(d>this.rules.lunge*dt) move(c,Math.atan2(c.ty-c.y,c.tx-c.x),this.rules.lunge);
        else {
          c.x=c.tx; c.y=c.ty;
          if(c.hp<=c.maxHp/2 && !c.repeat) { c.repeat=true; this.change('tell'); }
          else { c.repeat=false; c.attack++; this.change('rest'); }
        }
      } else if(c.t>=63+24*((c.attack-1)%3)) this.change('stalk');
    }
    projectiles() {
      for(const s of this.shots) bounce(s);
      for(const s of this.red) move(s,s.a,this.cat?this.rules.bossRed:this.rules.red);
      this.red=this.red.filter(s=>s.x>-3 && s.y>-3 && s.x<259 && s.y<227);
      if(!this.active) return;
      const frame=Math.floor(this.tick/10)%2;
      for(const m of this.mobs) {
        if(m.age<0) continue;
        const bits=m.kind==='hunt'?masks['Mon2'+frame]:m.kind==='aim'?masks['Mon4'+frame]:masks.Mon60;
        m.mask=sprite(m,bits,m.a-Math.PI/2,m.size/16);
      }
      const c=this.cat;
      const boss=c && sprite(c,c.guard?masks.Cat1:masks.Cat0,0,4,c.tx<c.x0);
      for(const s of this.shots) {
        const shot=bullet(s);
        if(boss && overlap(shot,boss)) {
          s.used=true;
          this.damage(1);
          if(!this.active) return;
        } else {
          const m=this.mobs.find(m=>m.hp && m.age>=0 && overlap(m.mask,shot));
          if(m) { s.used=true; if(!--m.hp) this.remove(m); }
        }
      }
      this.mobs=this.mobs.filter(m=>m.hp);
      this.shots=this.shots.filter(s=>!s.used);
      if(this.inv || this.practice) return;
      const player=turtle(this.p);
      const hit=s=>overlap(player,bullet(s));
      if(this.shots.some(s=>s.hot && hit(s))) this.die('self');
      else if(this.red.some(hit)) this.die('bullet');
      else if(this.mobs.some(m=>m.age>=0 && overlap(player,m.mask))) this.die('mob');
      else if(boss && overlap(player,boss)) this.die('cat');
    }
    step(turn=0,thrust=0) {
      this.tick++;
      for(const k of ['recovery','cool','inv','flash','blocked']) if(this[k]) this[k]--;
      if(this.phase==='over'||this.phase==='clear') { this.timer--; return; }
      if(this.phase==='exit') {
        this.projectiles();
        if(!--this.timer) {
          this.clear();
          this.phase='intro';
          this.flash=5;
          this.timer=95;
          this.p=spawn();
          this.cat={name:'Cat',x:128,y:64,attack:0,hp:this.rules.hp,maxHp:this.rules.hp,guard:0};
        }
        return;
      }
      if(this.phase==='intro') {
        if(!--this.timer) {
          this.phase='boss';
          this.inv=50;
          this.change('stalk');
        }
        return;
      }
      const p=this.p;
      move(p,p.a,thrust*this.rules.move);
      p.a+=turn*this.rules.turn*rad*dt;
      // Rotated extents of Ply's PolygonCollider2D, damage uses the sprite mask.
      const dx=Math.cos(p.a),dy=Math.sin(p.a);
      const extent=(forward,side)=>Math.max(...hull.map(([x,y])=>x*Math.abs(side)+y*forward));
      p.x=clamp(p.x,extent(-dx,dy),256-extent(dx,dy));
      p.y=clamp(p.y,extent(-dy,dx),224-extent(dy,dx));
      if(this.phase==='goal') return;
      if(this.phase==='waves') {
        this.scroll=(this.scroll+48*dt)%240;
        this.scrollItems();
        this.field();
      } else this.boss();
      this.projectiles();
    }
  }
  return Game;
})();
if(typeof module!=='undefined') module.exports=CatGame;
