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
  function row([kind,side,count,speed,spacing=0,drop=false,delay=0]) {
    const size = kind==='big'?32:16;
    const vertical = side==='top'||side==='bottom';
    const warning = side==='bottom'?1.25:1;
    return Array.from({length:count}, (_,i) => {
      const lane = Math.floor((i+.5)*(vertical?256:224)/size/count);
      return {
        x:vertical?(lane+.5)*size:side==='left'?size/2:256-size/2,
        y:vertical?(side==='top'?size/2:224-size/2):(lane+.5)*size,
        a:{top:90,bottom:-90,left:0,right:180}[side]*rad,
        r:size*.44, size, hp:size/16, speed:speed*16, kind,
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
  function spawn() { return {x:128,y:176,r:5,a:-Math.PI/2}; }

  class Game {
    constructor(wave=1) {
      this.phase='waves';
      this.p=spawn();
      this.lives=3;
      this.bombs=0;
      this.wave=wave-1;
      this.timer=75;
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
      this.shots.push({x:x+11*dx,y:y+11*dy,vx:160*dx,vy:160*dy,r:2.72,hot:false});
      this.cool=10;
      return true;
    }
    fan(o,a,n,gap) {
      for(let i=0;i<n && this.red.length<(this.cat?12:8);i++)
        this.red.push({x:o.x,y:o.y,r:2.72,a:a+(i-(n-1)/2)*gap*rad});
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
      if(this.inv || !this.active || this.practice) return;
      this.clear();
      if(--this.lives===0) return this.finish('over');
      this.p=spawn();
      this.inv=100;
      this.cool=0;
    }
    transition() {
      this.phase='exit';
      this.timer=125;
      this.item=null;
    }
    field() {
      if(!this.mobs.length) {
        if(this.wave===16) return this.transition();
        if(--this.timer>0) return;
        this.mobs=waves[this.wave++].flatMap(row);
        this.timer=this.wave%4===0?80:53;
      }
      for(const m of this.mobs) {
        m.age+=dt;
        if(m.age<0) continue;
        if(m.kind==='hunt' && m.age<1.4) m.a=aim(m,this.p);
        if(m.kind==='aim'||m.kind==='pair') {
          if(!m.fired && m.age>=.55) {
            m.fired=true;
            if(m.kind==='aim') this.fan(m,aim(m,this.p),1,0);
            else this.fan(m,m.a,2,26);
          }
          if(m.age<1.35) continue;
        }
        move(m,m.a,m.speed);
        if(Math.abs(m.x-128)>128+m.size/2 || Math.abs(m.y-112)>112+m.size/2 || m.age>10) m.hp=0;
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
      for(const s of this.red) move(s,s.a,96);
      this.red=this.red.filter(s=>s.x>-3 && s.y>-3 && s.x<259 && s.y<227);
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
      p.a+=turn*Math.PI*dt;
      move(p,p.a,thrust*80);
      p.x=clamp(p.x,8,248);
      p.y=clamp(p.y,12,212);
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
