// Repeatable control probes, not estimates of human success rates.
// node tests/balance.cjs [path to an alternate game.js] [runs per profile] [easy|hard]
const Game=require(process.argv[2]?require('node:path').resolve(process.argv[2]):'../web/game.js');
const runs=Number(process.argv[3]||24);
const dist=(p,q)=>Math.hypot(q.x-p.x,q.y-p.y);
const angle=(p,q)=>Math.atan2(q.y-p.y,q.x-p.x)-p.a;
function probe(seed,interval,start) {
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  let loot=seed;
  const g=new Game(start,process.argv[4]||'easy',()=>((loot=Math.imul(loot,22695477)+1>>>0)/4294967296));
  let turn=0,move=0,next=0,arrived=false;
  const losses=[];
  const die=g.die.bind(g);
  g.die=(cause)=>{
    const lives=g.lives;
    die();
    if(g.lives<lives) losses.push([g.cat?17:g.wave,cause||'unknown']);
  };
  while(g.tick<12000 && !['goal','clear','over'].includes(g.phase)) {
    if(g.phase==='boss') arrived=true;
    if(g.active && g.tick>=next) {
      next=g.tick+interval+Math.floor(random()*3);
      const p=g.p;
      const targets=g.cat?[g.cat]:g.mobs.filter(m=>m.age>=0 && m.x>=0 && m.x<=256 && m.y>=0 && m.y<=224);
      const target=targets.sort((a,b)=>dist(p,a)-dist(p,b))[0];
      const threats=targets.concat(g.red,g.shots.filter(s=>s.hot));
      // Extrapolate nearby objects in a straight line, without simulating future inputs.
      const hazards=threats.map(s=>{
        const v=s===g.cat?0:s.speed||(g.rules?(g.cat?g.rules.bossRed:g.rules.red):160);
        return {x:s.x,y:s.y,r:(s.r??(s===g.cat?24:s.size===32?13:6))+(p.r??9),dx:s.vx??(v*Math.cos(s.a||0)),dy:s.vy??(v*Math.sin(s.a||0))};
      });
      let best=-Infinity;
      const goal=g.items?.filter(item=>item.type==='life'||g.bombs<2)
        .sort((a,b)=>dist(p,a)-dist(p,b))[0];
      const collect=goal && (!target||dist(p,target)>75) && goal.y<p.y+40;
      const a=collect?angle(p,{x:goal.x,y:goal.y+12}):target?angle(p,target):0;
      turn=Math.cos(a)>.985?0:Math.sign(Math.sin(a));
      move=0;
      for(const direction of [0,1,-1]) {
        const dx=(g.rules?.move||80)*direction*Math.cos(p.a),dy=(g.rules?.move||80)*direction*Math.sin(p.a);
        let gap=60;
        for(const s of hazards) {
          const x=s.x-p.x,y=s.y-p.y,u=s.dx-dx,v=s.dy-dy;
          const t=Math.min(.65,Math.max(0,-(x*u+y*v)/(u*u+v*v||1)));
          gap=Math.min(gap,Math.hypot(x+t*u,y+t*v)-s.r);
        }
        const edge=Math.min(p.x+dx*.4,256-p.x-dx*.4,p.y+dy*.4,224-p.y-dy*.4);
        const approach=collect?5*direction*Math.cos(a):0;
        const score=approach+Math.min(gap,18)-Math.max(0,14-edge)*.5-Math.abs(direction)*2;
        if(score>best) {best=score;move=direction;}
      }
      if(best<0 && !g.inv && g.bombs && random()<.55) g.bomb();
      else if(!collect && target && Math.cos(a)>.977 && g.shots.length<3 && random()<.85) g.fire();
    }
    g.step(turn,move);
  }
  return {arrived,won:g.phase==='goal'||g.phase==='clear',losses,wave:arrived?17:g.wave};
}
for(const start of [1,17]) for(const delay of [15,9,5]) {
  const result=Array.from({length:runs},(_,i)=>probe(i+1,delay,start));
  const deaths={},waves={};
  for(const {losses} of result) for(const [wave,k] of losses) {
    deaths[k]=(deaths[k]||0)+1;
    waves[wave]=(waves[wave]||0)+1;
  }
  console.log(JSON.stringify({start,delay,runs,median:result.map(r=>r.wave).sort((a,b)=>a-b)[Math.floor(runs/2)],
    boss:result.filter(r=>r.arrived).length,clear:result.filter(r=>r.won).length,deaths,waves}));
}
