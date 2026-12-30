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
  for(let i=0;i<25;i++) g.step(1,0);
  g.step(0,1);
  assert.ok(Math.abs(g.p.x-129.6)<.001);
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
  g.mobs=[{x:128,y:130,r:4,hp:1,age:1}];
  g.projectiles();
  assert.equal(g.shots.length,15);
  assert.ok(g.fire());
  assert.equal(g.shots.length,16);
});
test('bomb drops, pickup and cleanup spare future spawns',()=>{
  for(const wave of [6,13]) {
    const g=new Game(wave);
    g.practice=true;
    step(g,75);
    const m=g.mobs.find(m=>m.carrier);
    while(!m.entered) g.step();
    g.shots.push({x:m.x,y:m.y,r:2.72,vx:0,vy:0});
    g.step();
    assert.ok(g.item);
    Object.assign(g.p,{x:g.item.x,y:g.item.y});
    g.step();
    assert.equal(g.bombs,1);
    g.fire();
    g.fan(g.p,0,3,10);
    const pending=g.mobs.filter(e=>e.age < -e.warning);
    assert.ok(g.bomb());
    assert.deepEqual(g.mobs,pending);
    assert.deepEqual([g.bombs,g.inv,g.red.length,g.shots.length],[0,50,0,0]);
  }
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
  assert.deepEqual([g.phase,g.inv,g.cat.hp,g.bombs],['boss',50,20,2]);
  g.cat.hp=10;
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
  assert.deepEqual([g.cat.hp,g.shots.length],[19,0]);
  g.bombs=2;
  g.bomb();
  for(let lives=2;lives>=0;lives--) {
    step(g,g.inv);
    g.die();
    assert.deepEqual([g.lives,g.cat.hp,g.bombs],[lives,16,1]);
  }
  assert.equal(g.phase,'over');
  const win=boss();
  win.practice=true;
  for(let i=0;i<5000 && win.active;i++) {win.fire();win.step();}
  assert.deepEqual([win.phase,win.cat.hp,win.shots.length,win.red.length],['clear',0,0,0]);
});
test('original 12 waves exhaust the four sides; normal and big lanes start off screen',()=>{
  for(const random of [()=>.01,()=>.8]) {
    const g=new Game(0,random);
    assert.equal(g.sequence.length,12);
    for(let i=0;i<12;i+=4) assert.equal(new Set(g.sequence.slice(i,i+4).map(r=>r[0].side)).size,4);
    for(const row of g.sequence) {
      const {side,size}=row[0],vertical=['top','bottom'].includes(side);
      assert.equal(row.length,(vertical?256:224)/size);
      const edge=size===16?16:24;
      row.forEach((m,i)=>{
        assert.equal(vertical?m.x:m.y,(i+.5)*size);
        assert.equal(vertical?m.y:m.x,({top:-edge,bottom:224+edge,left:-edge,right:256+edge})[side]);
        assert.equal(m.speed,size===16?240:160);
      });
    }
    for(let i=0;i<13000&&g.phase!=='clear';i++) g.step();
    assert.equal(g.wave,12);
    assert.equal(g.phase,'clear');
    assert.equal(g.cat,undefined);
  }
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
      assert.ok(Math.abs(Math.hypot(s.x-prev.x,s.y-prev.y)-3.2)<1e-6);
    }
  }
});
