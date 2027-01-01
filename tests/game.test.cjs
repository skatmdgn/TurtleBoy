const test = require('node:test');
const assert = require('node:assert/strict');
const Game = require('../web/game.js');
function step(g,n) { for(let i=0;i<n;i++) g.step(); }
function boss() {
  const g=new Game(17);
  step(g,220);
  assert.equal(g.phase,'boss');
  return g;
}
test('turn 90 degrees, move and reverse',()=>{
  const g=new Game();
  for(let i=0;i<20;i++) g.step(1,0);
  g.step(0,1);
  assert.ok(Math.abs(g.p.x-129.84)<.001);
  g.step(0,-1);
  assert.equal(g.p.x,128);
});
test('first shot returns and kills its owner, no repeated deaths during invulnerability',()=>{
  const g=new Game();
  g.fire();
  step(g,40);
  assert.equal(g.shots[0].hot,false);
  step(g,20);
  assert.equal(g.shots[0].hot,true);
  step(g,50);
  assert.deepEqual([g.lives,g.shots.length],[2,0]);
  g.die();
  assert.equal(g.lives,2);
});
test('both axes reflect indefinitely at corners and at the bottom',()=>{
  const g=new Game();
  g.practice=true;
  const s={x:252,y:220,r:2.72,vx:120,vy:120};
  g.shots.push(s);
  g.projectiles();
  assert.deepEqual([s.vx,s.vy],[-120,-120]);
  for(let i=0;i<20000;i++) {
    g.projectiles();
    assert.ok(s.x>=s.r && s.x<=256-s.r && s.y>=s.r && s.y<=224-s.r);
  }
  assert.equal(g.shots[0],s);
});
test('cooldown and hard cap, a real hit frees exactly one slot',()=>{
  const g=new Game();
  g.practice=true;
  g.timer=500;
  for(let i=0;i<16;i++) {
    assert.ok(g.fire());
    step(g,9);
    assert.ok(!g.fire());
    step(g,1);
  }
  assert.ok(!g.fire());
  g.mobs=[{x:128,y:130,a:Math.PI/2,size:16,hp:1,age:1}];
  g.projectiles();
  assert.equal(g.shots.length,15);
  assert.ok(g.fire());
  assert.equal(g.shots.length,16);
});
test('both drops immediately scroll during wave gaps, stack independently and expire',()=>{
  for(const mode of ['easy','hard']) {
    const rolls=[0,.18,.99];
    const g=new Game(1,mode,()=>rolls.shift());
    g.timer=500;
    for(const x of [24,72,128]) g.remove({x,y:50,drop:g.rollDrop()});
    assert.deepEqual(g.items.map(i=>i.type),['life','bomb']);
    g.step();
    for(const item of g.items) assert.equal(item.y,50+g.scroll);
    step(g,49);
    assert.ok(Math.abs(g.items[0].y-98)<1e-8);
    step(g,150);
    assert.equal(g.items.length,0);
    assert.equal(g.lives,3);
  }
});
test('only actual pickups award a life or bomb and the last drop survives the last kill',()=>{
  const g=new Game(16,'easy',()=>0);
  g.wave=16;
  g.mobs=[{x:50,y:40,a:Math.PI/2,age:1,size:16,hp:1,drop:g.rollDrop()}];
  g.shots=[{x:50,y:40,vx:0,vy:0,r:2.72}];
  g.projectiles();
  g.step();
  assert.equal(g.phase,'waves');
  assert.equal(g.items[0].type,'life');
  g.items.push({x:50,y:41,type:'bomb'});
  Object.assign(g.p,{x:50,y:41});
  g.step();
  assert.deepEqual([g.lives,g.bombs,g.items.length,g.phase],[4,2,0,'exit']);
});
test('bomb releases marked warning drops and spares future arrivals',()=>{
  const g=new Game(3,'easy',()=>0);
  step(g,75);
  g.fire();g.fan(g.p,0,3,10);
  const pending=g.mobs.filter(e=>e.age < -e.warning);
  assert.ok(g.bomb());
  assert.deepEqual(g.mobs,pending);
  assert.deepEqual([g.bombs,g.inv,g.red.length,g.shots.length,g.items.length],[0,50,0,0,1]);
  assert.equal(g.items[0].type,'life');
  assert.equal(g.items[0].y,16);
  assert.ok(pending.length>0 && pending.every(m=>m.drop==='life'));
});
test('all waves, exit, flash, intro and solo Cat',()=>{
  const g=new Game();
  g.practice=true;
  const waves=new Set();
  while(g.phase==='waves' && g.tick<10000) {
    g.step();
    assert.ok(g.red.length<=8);
    if(g.wave) waves.add(g.wave);
  }
  assert.equal(waves.size,16);
  assert.equal(g.phase,'exit');
  g.bombs=2;
  g.shots.push({x:128,y:40,r:2.72,vx:0,vy:160});
  step(g,124);
  assert.equal(g.shots.length,1);
  g.step();
  assert.deepEqual([g.flash,g.shots.length,g.red.length],[5,0,0]);
  step(g,95);
  assert.deepEqual([g.phase,g.inv,g.cat.hp,g.bombs],['boss',50,16,2]);
  g.cat.hp=8;
  let repeat=false;
  for(let i=0;i<1500;i++) {
    g.step();
    repeat ||= g.cat.repeat;
    assert.ok(!g.mobs.length && g.red.length<=12);
  }
  assert.ok(repeat);
});
test('boss immunity consumes shots, bomb damage, three lives, victory',()=>{
  const g=boss();
  const hit=()=>{g.shots.push({x:g.cat.x,y:g.cat.y,r:2.72,vx:0,vy:0});g.projectiles();};
  hit();hit();
  assert.deepEqual([g.cat.hp,g.shots.length],[15,0]);
  g.bombs=2;
  g.bomb();
  for(let lives=2;lives>=0;lives--) {
    step(g,g.inv);
    g.die();
    assert.deepEqual([g.lives,g.cat.hp,g.bombs],[lives,12,1]);
  }
  assert.equal(g.phase,'over');
  const win=boss();
  win.practice=true;
  for(let i=0;i<5000 && win.active;i++) {win.fire();win.step();}
  assert.deepEqual([win.phase,win.cat.hp,win.shots.length,win.red.length],['goal',0,0,0]);
});
test('normal and big formations cover all 90 off-screen lanes',()=>{
  let lanes=0;
  for(const side of ['top','bottom','left','right']) for(const size of [16,32]) {
    const vertical=['top','bottom'].includes(side);
    const count=(vertical?256:224)/size;
    const edge=size===16?16:24;
    Game.formation([size===16?'line':'big',side,count,6]).forEach((m,i)=>{
      assert.equal(vertical?m.x:m.y,(i+.5)*size);
      assert.equal(vertical?m.y:m.x,({top:-edge,bottom:224+edge,left:-edge,right:256+edge})[side]);
      lanes++;
    });
  }
  assert.equal(lanes,90);
});
test('paired shots inherit both local offsets and signed ten degree rotations',()=>{
  for(const a of [0,Math.PI/2,Math.PI,-Math.PI/2]) {
    const g=new Game();
    g.pair({x:128,y:112,a});
    assert.equal(g.red.length,2);
    for(const [i,s] of g.red.entries()) {
      const sign=i?-1:1, x=s.x-128,y=s.y-112;
      assert.ok(Math.abs(x*Math.cos(a)+y*Math.sin(a)-4.8)<1e-6);
      assert.ok(Math.abs(x*Math.sin(a)-y*Math.cos(a)-sign*4.8)<1e-6);
      assert.ok(Math.abs(s.a-a+sign*Math.PI/18)<1e-6);
      if(!i) continue;
      const prev={...s};g.projectiles();
      assert.ok(Math.abs(Math.hypot(s.x-prev.x,s.y-prev.y)-1.92)<1e-6);
    }
  }
});
test('midpoint never grants a life and respawn refills only an empty bomb slot',()=>{
  for(const lives of [1,2,3]) {
    const g=new Game(8);
    assert.equal(g.bombs,1);
    g.lives=lives;
    g.practice=true;
    while(g.wave<9 && g.tick<1000) g.step();
    assert.equal(g.wave,9);
    assert.equal(g.lives,lives);
    assert.equal(g.recovery,0);
    step(g,66);
    assert.equal(g.recovery,0);
    assert.equal(g.lives,lives);
  }
  for(const bombs of [0,1,2]) {
    const g=new Game();
    g.bombs=bombs;
    g.die();
    assert.deepEqual([g.bombs,g.inv,g.lives],[Math.max(1,bombs),150,2]);
  }
});
test('each straight formation leaves a route without shooting',()=>{
  for(let wave=1;wave<=16;wave++) {
    const g=new Game(wave);
    step(g,75);
    for(const side of ['top','bottom','left','right']) {
      const column=side==='top'||side==='bottom'?'x':'y';
      const lanes=g.mobs.filter(m=>m.side===side && m.kind==='line').map(m=>m[column]);
      if(lanes.length>1) assert.ok(lanes.some((x,i)=>i && x-lanes[i-1]>=32));
    }
  }
});
test('visible head, flippers and feet take damage, transparent corners do not',()=>{
  for(const mode of ['easy','hard']) for(const rotation of [0,Math.PI/2,Math.PI,3*Math.PI/2]) {
    for(const [dx,dy,hit] of [[0,-14,true],[10,1,true],[5,14,true],[7,-10,false],[10,-8,false],[0,-15,false]]) {
      for(const own of [false,true]) {
        const g=new Game(1,mode);
        g.p.a+=rotation;
        const shot={x:g.p.x+dx*Math.cos(rotation)-dy*Math.sin(rotation),
          y:g.p.y+dx*Math.sin(rotation)+dy*Math.cos(rotation),a:0,r:2.72,vx:0,vy:0,hot:true};
        if(!own) shot.x-=g.rules.red*.02;
        (own?g.shots:g.red).push(shot);
        g.projectiles();
        assert.equal(g.lives,hit?2:3,[mode,rotation,dx,dy,own].join('/'));
      }
    }
  }
});
test('hard uses the earlier combat profile and is playable through the solo phase',()=>{
  const g=new Game(1,'hard');
  assert.equal(g.bombs,0);
  g.die();
  assert.deepEqual([g.bombs,g.inv],[0,100]);
  g.practice=true;
  while(g.phase!=='boss' && g.tick<10000) g.step();
  assert.deepEqual([g.wave,g.phase,g.cat.hp,g.mobs.length],[16,'boss',20,0]);
});

// Each character encodes ten 50 Hz steps of turn, thrust and one button press.
// Generated with a 36-tick lookahead, then replayed on unmodified game instances.
test('both stages can be cleared with normal controls and no invincibility cheat',()=>{
  const inputs={
    easy: 'aaaaaaaaahdddddpdeeegdekbaaaaaaaaaahddmdddddddbdaphgaaaaaaaaaaaghdddddhdeebeeddcdeedegdaee'+
      'edddaaaaaaaagdddddddddddddddddddddddocfbabaaaaaaaaaaaaaaaaddgpmdaddaphgdddeaaaaaaaaaaaaaaa'+
      'ddddeeeebddggaagcldggjaaaaaaagdddgddmddgdddddddddddgaddadadddmaaaaaaaadddddadmeelcaaaaaaaa'+
      'aaabapmddqdeaaaaaaaaaagidadddddkdgdaedmieeeeddiceegdgdddddaaaaaaaaaaaaaabdddddddddeebdadde'+
      'eedeedddaaaaaaaaaaaddamddddbabdjapgggdaaaaaaaaaaaaaggdeeeeeeeekddddglfjmheddddddddhddddeea'+
      'aaaaaaaaahdcpendrofcffeeendeaaaaaaaaaaaaagdddddddddddbddeeidhdafhkbggedenaaaaaadddpdjajmag'+
      'dddddddfeeedejamddpifkaaaeeeeeeeeeeeeeeeeeeeeeemmjmmmmmnnnnnnnnmmnmjxolilaajmmjkjmmnlffjpp'+
      'jyqmaaaa',
    hard: 'aaaaaaaaadaddiarmgemiiigcaaaaaaaehjpdroehmeeeaaaaaaaaaaaaddeeegeeaahhddgbhiddgaeegdddaaaaa'+
      'aaaaaaabieeeeeemdddddddifcofcaaaaaaaaaaaaacddpmjmdmajajaaaaaaagggeddddeeedgjgadailfedebcad'+
      'djaaaaaaaaaaadmddddgbgddeeegagapdmedddidddaaaaaaaaaaaghgobedpdkmdeeekaaaaaaaaaaaaaaadmddao'+
      'glaaaaaaaahjdlpjmgggpaabeaddiffaaddqcehhhmdeaaaaaaaaaaaaacaaghaaaddddadgggdadhdadabgsaaaaa'+
      'acdekmlajmarrffggaaaaaaaaaaaaaaddrejgelhhaicriiiggjajdeghgjaaaaaaaakjdjoicrnlfcbaaaaaaaaaa'+
      'aaggeddddeeeeegaegradmagofabegpdajjaaaaaaaaaiiccsaadddmdahiffeigdaddmmmddddieeddgaaaaeeeee'+
      'eeeeeeeeeeeeeeeeejmmmnnnnnnnnnnmmmjmmmmmmmmpmmmmqmmmmmmmmmmpmmjkknmnonnnoaaa',
  };
  for(const [mode,keys] of Object.entries(inputs)) {
    let seed=1;
    const g=new Game(1,mode,()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296));
    for(const key of keys) {
      const n='abcdefghijklmnopqrstuvwxyz0'.indexOf(key);
      if(n>=18) g.bomb();
      else if(n>=9) g.fire();
      for(let i=0;i<10;i++) g.step(Math.floor(n/3)%3-1,n%3-1);
    }
    assert.equal(g.phase,'goal');
    for(let i=0;i<300 && !g.onGoal;i++) {
      const a=Math.atan2(Game.goal.y-g.p.y,Game.goal.x-g.p.x)-g.p.a;
      if(Math.cos(a)>.998) g.step(0,1);
      else g.step(Math.sign(Math.sin(a)),0);
    }
    assert.ok(g.confirmClear());
    assert.deepEqual([g.phase,g.wave,g.lives],['clear',16,mode==='easy'?5:8]);
  }
});
test('each formation rolls once before any warning, and a bomb pays exactly the marked drops',()=>{
  for(const [mode,life,all] of [['easy',12,32],['hard',10,25]]) {
    let n=0;
    const sample=new Game(1,mode,()=>n++/100);
    const drops=Array.from({length:100},()=>sample.rollDrop());
    assert.equal(drops.filter(type=>type==='life').length,life);
    assert.equal(drops.filter(Boolean).length,all);
    let calls=0;
    const g=new Game(1,mode,()=>[0,.18,.99][calls++%3]);
    step(g,75);
    assert.equal(calls,g.mobs.length);
    const expected=g.mobs.map(m=>m.drop).filter(Boolean);
    assert.deepEqual(expected.slice(0,2),['life','bomb']);
    g.random=()=>assert.fail('rerolled');
    step(g,70);
    g.bombs=2;
    g.bomb();g.bomb();
    assert.deepEqual(g.items.map(i=>i.type),expected);
  }
});
test('a marked big enemy drops only on the final shot, and escape pays nothing',()=>{
  const g=new Game(3,'easy',()=>0);
  g.practice=true;
  step(g,160);
  const m=g.mobs[0];
  assert.equal(m.drop,'life');
  for(let i=1;i<=2;i++) {
    g.shots.push({x:m.x,y:m.y,r:2.72,vx:0,vy:0});
    g.projectiles();
    assert.equal(g.items.length,i-1);
  }
  g.items=[];
  step(g,240);
  assert.equal(g.items.length,0);
});
test('post-boss navigation has no timeout, attacks, damage or automatic confirmation',()=>{
  const g=boss();
  g.cat.hp=1;
  g.fire();
  g.fan(g.p,0,3,20);
  assert.ok(g.bomb());
  const {x,y}=g.cat;
  step(g,500);
  assert.deepEqual([g.phase,g.shots.length,g.red.length,g.cat.x,g.cat.y],['goal',0,0,x,y]);
  assert.equal(g.confirmClear(),false);
  g.bombs=1;
  assert.equal(g.bomb(),false);
  assert.equal(g.fire(),false);
  g.die();
  assert.equal(g.lives,3);
  for(let i=0;i<70;i++) g.step(0,1);
  assert.equal(g.onGoal,true);
  step(g,500);
  assert.equal(g.phase,'goal');
  assert.equal(g.confirmClear(),true);
  assert.equal(g.confirmClear(),false);
});
test('a lethal shot clears all remaining bullets immediately and locks fire until exit',()=>{
  for(const mode of ['easy','hard']) {
    const g=new Game(17,mode);
    step(g,220);
    g.cat.hp=1;
    g.fan(g.cat,0,3,30);
    g.shots.push({x:128,y:64,vx:0,vy:0,r:2.72},{x:10,y:20,vx:160,vy:0,hot:true,r:2.72});
    g.projectiles();
    assert.deepEqual([g.phase,g.red.length,g.shots.length],['goal',0,0]);
    g.bombs=2;
    for(let i=0;i<200;i++) {g.step();assert.ok(!g.fire()&&!g.bomb());}
    assert.deepEqual([g.red.length,g.shots.length,g.bombs],[0,0,2]);
    g.p.y=48;
    assert.ok(g.confirmClear());
    assert.equal(g.fire(),false);
  }
});
