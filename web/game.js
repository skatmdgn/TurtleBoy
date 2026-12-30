'use strict';
// Simulation runs at 50 Hz. Coordinates and velocities use pixels and seconds.
const CatGame = (() => {
  const dt = .02, rad = Math.PI / 180;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const contact = (a,b) => (a.x-b.x)**2 + (a.y-b.y)**2 <= (a.r+b.r)**2;
  const aim = (a,b) => Math.atan2(b.y-a.y,b.x-a.x);
  const move = (o,angle,v) => {
    o.x += Math.cos(angle)*v*dt;
    o.y += Math.sin(angle)*v*dt;
  };
  // Each row: behavior, entry side, count, Unity speed, spacing, carrier, start delay.
  const waves = [
    [['line','top',8,6]],
    [['line','left',9,7]],
    [['big','top',5,5,.65]],
    [['hunt','top',4,3.5,.6]],
    [['line','bottom',10,7]],
    [['aim','top',5,5,.55,true]],
    [['pair','right',6,8,.55]],
    [['hunt','left',5,4,.45]],
    [['line','top',16,9]],
    [['line','right',8,8],['aim','top',3,5,.5,false,1.4]],
    [['big','bottom',6,6,.65]],
    [['line','left',7,8],['line','right',7,8,0,false,1.1]],
    [['hunt','right',4,4,.55],['aim','top',4,6,.6,true,1]],
    [['line','top',8,10],['line','left',7,10,0,false,.9]],
    [['pair','bottom',8,8,.55]],
    [['line','top',10,10],['hunt','left',3,4,.55,false,1],['aim','right',3,6,.65,false,2]]
  ];
  // Mon6Spawner.cs has two fixed openings and a nonrepeating random tail.
  function originalWaves(random) {
    const types=random()<.5?[1,2,1,2,3,2,3,2]:[2,1,2,1,2,3,2,3];
    const pick=list=>list[Math.floor(random()*list.length)];
    while(types.length<12) types.push(pick([1,2,3].filter(t=>t!==types.at(-1))));
    let sides=[],last;
    return types.map(type=>{
      if(!sides.length) sides=['top','bottom','left','right'];
      last=pick(sides.filter(side=>side!==last));
      sides.splice(sides.indexOf(last),1);
      const count=(last==='left'||last==='right'?14:16)/(type===2?2:1);
      const mobRow=row([['','line','big','pair'][type],last,count,type===2?10:15],true);
      let delay=0;
      if(type!==1) {
        const pool=mobRow.slice();
        while(pool.length) {
          const [m]=pool.splice(Math.floor(random()*pool.length),1);
          m.age=-delay;
          delay+=.5+.5*random();
        }
      }
      return mobRow;
    });
  }
  function row([kind,side,count,speed,spacing=0,drop=false,delay=0],original=false) {
    const size = kind==='big'?32:16;
    const vertical = side==='top'||side==='bottom';
    const warning = original?0:side==='bottom'?1.25:1;
    const edge=size===32?-24:-16;
    return Array.from({length:count}, (_,i) => {
      const lane = Math.floor((i+.5)*(vertical?256:224)/size/count);
      return {
        x:vertical?(lane+.5)*size:side==='left'?edge:256-edge,
        y:vertical?(side==='top'?edge:224-edge):(lane+.5)*size,
        a:{top:90,bottom:-90,left:0,right:180}[side]*rad,
        r:size/2, size, hp:original?1:size/16, speed:speed*16, kind, side,
        carrier:drop && i===Math.floor(count/2), warning,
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
  function spawn() { return {x:128,y:176,r:5,a:-Math.PI/2}; }

  class Game {
    constructor(wave=1,random=Math.random) {
      this.random=random;
      this.original=wave===0;
      this.sequence=this.original?originalWaves(random):null;
      this.phase='waves';
      this.p=spawn();
      this.lives=3;
      this.bombs=0;
      this.wave=Math.max(0,wave-1);
      this.timer=this.original?150:75;
      this.tick=0;
      this.scroll=0;
      this.inv=this.cool=this.flash=this.blocked=0;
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
    remove(m) {
      m.hp=0;
      if(m.carrier) this.item={x:clamp(m.x,16,240),y:clamp(m.y,16,176),r:9.4};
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
      if(!c.hp) this.finish('clear');
    }
    finish(phase) {
      this.phase=phase;
      this.timer=100;
      this.clear();
    }
    die() {
      if(this.inv || !this.active || this.practice || this.original) return;
      this.clear();
      if(--this.lives===0) return this.finish('over');
      this.p=spawn();
      this.inv=100;
      this.cool=0;
    }
    transition() {
      this.phase='exit';
      this.exitTicks=this.original?Math.ceil((480-this.scroll)/(.02*48)):125;
      this.timer=this.exitTicks;
      this.item=null;
    }
    field() {
      if(!this.mobs.length) {
        if(this.wave===(this.original?12:16)) return this.transition();
        if(--this.timer>0) return;
        if(this.original) {
          this.mobs=this.sequence[this.wave++];
          this.timer=this.wave===8?125:Math.ceil(75+25*this.random());
        } else {
          this.mobs=waves[this.wave++].flatMap(spec=>row(spec));
          this.timer=this.wave%4===0?80:53;
        }
      }
      for(const m of this.mobs) {
        m.age+=dt;
        if(m.age<0) continue;
        if(m.kind==='hunt' && m.age<1.4) m.a=aim(m,this.p);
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
          if(m.kind==='pair' && !m.wait) this.pair(m);
          if(m.kind==='aim' && m.wait===27) this.fan(m,aim(m,this.p),1,0);
          if(++m.wait<=(m.kind==='pair'?75:67)) continue;
        }
        move(m,m.a,m.speed);
        const edge=m.size===32?24:8;
        if(m.x>=0 && m.x<=256 && m.y>=0 && m.y<=224) m.entered=true;
        if((m.entered && (Math.abs(m.x-128)>128+edge || Math.abs(m.y-112)>112+edge)) || m.age>10) m.hp=0;
      }
      if(this.item) {
        this.item.y+=24*dt;
        if(contact(this.p,this.item)) {
          this.bombs=Math.min(2,this.bombs+1);
          this.item=null;
        } else if(this.item.y>232) this.item=null;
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
        if(k>=1) { this.fan(c,aim(c,this.p),3,24); this.change('tell'); }
      } else if(c.mode==='tell') {
        if(c.t>=(c.repeat?40:55)) this.change('lunge');
      } else if(c.mode==='lunge') {
        const d=Math.hypot(c.tx-c.x,c.ty-c.y);
        if(d>224*dt) move(c,Math.atan2(c.ty-c.y,c.tx-c.x),224);
        else {
          c.x=c.tx; c.y=c.ty;
          if(c.hp<=10 && !c.repeat) { c.repeat=true; this.change('tell'); }
          else { c.repeat=false; c.attack++; this.change('rest'); }
        }
      } else if(c.t>=63+24*((c.attack-1)%3)) this.change('stalk');
    }
    projectiles() {
      for(const s of this.shots) bounce(s);
      for(const s of this.red) { move(s,s.a,160);s.ticks=(s.ticks||0)+1; }
      this.red=this.red.filter(s=>(!this.original||s.ticks<100) && s.x>-3 && s.y>-3 && s.x<259 && s.y<227);
      if(!this.active) return;
      for(const s of this.shots) {
        if(this.cat && contact(s,this.cat)) {
          s.used=true;
          this.damage(1);
          if(!this.active) return;
        } else {
          const m=this.mobs.find(m=>m.hp && m.age>=0 && contact(m,s));
          if(m) { s.used=true; if(!--m.hp) this.remove(m); }
        }
      }
      this.mobs=this.mobs.filter(m=>m.hp);
      this.shots=this.shots.filter(s=>!s.used);
      if(this.original) {
        this.mobs=this.mobs.filter(m=>m.age<0 || !contact(m,this.p));
        this.red=this.red.filter(s=>!contact(s,this.p));
        return;
      }
      if(this.shots.some(s=>s.hot && contact(s,this.p)) ||
         this.red.some(s=>contact(s,this.p)) ||
         this.mobs.some(m=>m.age>=0 && contact(m,this.p)) ||
         (this.cat && contact(this.cat,this.p))) this.die();
    }
    step(turn=0,thrust=0) {
      this.tick++;
      for(const k of ['cool','inv','flash','blocked']) if(this[k]) this[k]--;
      if(this.phase==='over'||this.phase==='clear') { this.timer--; return; }
      if(this.phase==='exit') {
        this.projectiles();
        if(!--this.timer) {
          this.clear();
          if(this.original) return this.finish('clear');
          this.phase='intro';
          this.flash=5;
          this.timer=95;
          this.p=spawn();
          this.cat={x:128,y:64,r:24,attack:0,hp:20,guard:0};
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
      move(p,p.a,thrust*80);
      p.a+=turn*Math.PI*dt;
      // Rotated extents of Ply's PolygonCollider2D, separate from the damage circle.
      const dx=Math.cos(p.a),dy=Math.sin(p.a);
      const extent=(forward,side)=>Math.max(...hull.map(([x,y])=>x*Math.abs(side)+y*forward));
      p.x=clamp(p.x,extent(-dx,dy),256-extent(dx,dy));
      p.y=clamp(p.y,extent(-dy,dx),224-extent(dy,dx));
      if(this.phase==='waves') {
        this.scroll=(this.scroll+48*dt)%240;
        this.field();
      } else this.boss();
      this.projectiles();
    }
  }
  return Game;
})();
if(typeof module!=='undefined') module.exports=CatGame;
