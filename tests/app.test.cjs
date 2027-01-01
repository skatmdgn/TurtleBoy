// Exercise the offline scripts with a simulated clock, input and storage.
// Rendering and audio playback still need a browser.
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const read=file=>fs.readFileSync(__dirname+'/../web/'+file,'utf8');
async function boot(saved={}) {
  const events={},draws=[],labels=[];
  const noop=()=>{};
  const ctx={save:noop,restore:noop,translate:noop,rotate:noop,scale:noop,
    fillRect:noop,fillText:(...args)=>labels.push(args),drawImage:(img,...args)=>{
      assert.ok(img.src);
      draws.push([img.src.split('/').pop(),...args]);
    }};
  let frame,clock=0;
  const canvas={getBoundingClientRect:()=>({left:0,top:0,width:256,height:224}),getContext:()=>ctx,addEventListener:(k,f)=>events[k]=f};
  const env=vm.createContext({
    console,location:{protocol:'file:'},navigator:{},
    window:{addEventListener:(k,f)=>events[k]=f},
    document:{querySelector:s=>s==='canvas'?canvas:{replaceChildren:noop,append:noop},
      createElement:()=>({append:noop}),querySelectorAll:()=>[],documentElement:{},fonts:{load:noop}},
    Image:class {decode(){}},Audio:class {pause(){} async play(){}},
    localStorage:{setItem:(k,v)=>saved[k]=v,getItem:k=>saved[k]},
    requestAnimationFrame:f=>frame=f
  });
  const run=code=>vm.runInContext(code,env);
  for(const f of ['text.js','game.js','app.js']) await run(read(f));
  await run('initialized');
  const tick=(n=1)=>{while(n--) { draws.length=labels.length=0; frame(clock+=20); }};
  const press=(code,repeat=false)=>events.keydown({code,repeat,preventDefault:noop});
  const tap=(...codes)=>codes.forEach(code=>{press(code);events.keyup({code});tick();});
  tick();
  const pointer=(type,x,y)=>{ events[type]({clientX:x,clientY:y,button:0,pointerType:'mouse'});tick(); };
  return {run,tap,tick,press,draws,labels,pointer};
}
test('offline text matches JSON and both locales have all keys',async()=>{
  const {run}=await boot();
  const text=JSON.parse(read('text.json'));
  assert.equal(run('JSON.stringify(offlineText)'),JSON.stringify(text));
  assert.deepEqual(Object.keys(text.ko).sort(),Object.keys(text.en).sort());
});
test('title, selection, single fire, pause, retry, clear and reload',async()=>{
  const saved={};
  const {run,tap,tick,press}=await boot(saved);
  tap('Enter','Enter','Enter');
  assert.equal(run('page'),'game');
  press('KeyZ');tick(12);press('KeyZ',true);
  assert.equal(run('game.shots.length'),1);
  tap('Escape');
  const before=run('game.tick');
  tick(50);
  assert.equal(run('game.tick'),before);
  tap('Escape');
  run('game.inv=0; game.lives=1; game.die()');
  tick(101);
  assert.equal(run('game.lives'),3);
  run("game=new CatGame(17);for(let i=0;i<220;i++)game.step();game.cat.hp=1;game.shots.push({x:128,y:64,r:2.72,vx:0,vy:0})");
  tick(160);
  assert.equal(run('game.phase'),'goal');
  assert.equal(run('config.clearCat'),false);
  tap('Enter');
  assert.equal(run('game.phase'),'goal');
  run('for(let i=0;i<70;i++)game.step(0,1)');
  tap('Enter');
  assert.equal(run('game.phase'),'clear');
  tick(100);
  assert.equal(run('page'),'title');
  assert.equal((await boot(saved)).run('config.clearCat'),true);
});
test('boss practice, invincibility and isolated save',async()=>{
  const saved={};
  const {run,tap,tick}=await boot(saved);
  tap('KeyX','ArrowLeft','ArrowDown','Enter','ArrowDown','Enter');
  tick(230);
  assert.equal(run('game.phase'),'boss');
  assert.equal(run('game.practice'),true);
  run("game.cat.hp=1;game.p.y=48");
  tap('KeyX');
  assert.equal(run('game.phase'),'goal');
  tap('KeyZ');
  tick(100);
  assert.equal(run('page'),'practice');
  assert.deepEqual(saved,{});
});
test('options and key rebinding persist',async()=>{
  const saved={};
  const {tap}=await boot(saved);
  tap('ArrowUp','Enter','Enter','ArrowDown','ArrowDown','ArrowDown','ArrowDown','Enter','Escape');
  tap('ArrowDown','Enter','ArrowDown','ArrowDown','Enter','Escape');
  tap('ArrowDown','ArrowDown','Enter','Enter','KeyQ');
  const {run}=await boot(saved);
  assert.equal(run('config.keys[0]'),'KeyQ');
  assert.equal(run('config.sound'),false);
  assert.equal(run('config.lang'),'en');
});
test('Title.unity logo and buttons, six 24px portraits around the center',async()=>{
  const {draws,labels,tap}=await boot();
  assert.deepEqual(draws[0],['Logo.png',53,15]);
  assert.deepEqual(labels.map(a=>a.slice(0,3)),[
    ['시작',128,138],['옵션',128,166],['©2021 DONGBO SOFT',128,201]
  ]);
  tap('Enter','Enter');
  for(const [name,x,y] of [['Cat',192,104],['Dog',64,104],['Frog',96,168],
    ['Monkey',160,168],['Mouse',96,40],['Snake',160,40]]) {
    assert.ok(draws.some(a=>a[0]===name+'.png' && a[5]===x-12 && a[6]===y-12 && a[7]===24 && a[8]===24));
  }
  assert.equal(draws.filter(a=>a[0]==='SelectBar.png').length,6);
});
test('Cat palette stays fixed across animation, damage, ricochet and boss fire',async()=>{
  const {run,draws}=await boot();
  run('start(false); game.fire(); game.shots.push({...game.shots[0],hot:true}); game.fan(game.p,0,1,0)');
  run("game.mobs=['big','line','hunt','aim'].map(kind=>({age:1,x:20,y:20,size:kind==='big'?32:16,hp:1,kind}))");
  for(const tick of [0,10]) {
    draws.length=0;
    run('game.tick='+tick+';drawGame(game)');
    const frames=name=>draws.filter(d=>d[0]===name+'.png').map(d=>d.slice(1,3));
    assert.deepEqual(frames('Mon6'),[[0,0],[0,0]]);
    for(const name of ['Mon2','Mon4']) assert.deepEqual(frames(name),[[tick?16:0,0]]);
    assert.deepEqual(frames('Bullet'),[[0,0],[0,0],[6,0]]);
  }
  draws.length=0;
  run('game=new CatGame(17);for(let i=0;i<325;i++) game.step();drawGame(game)');
  assert.deepEqual(draws.filter(d=>d[0]==='Bullet.png').map(d=>d[1]),[6,6,6]);
});
test('title, field, pause and nested options keep the right scene and soundtrack',async()=>{
  const {run,tap,tick}=await boot();
  tap('ArrowDown');
  assert.equal(run('music'),'Turtle Boy');
  tap('ArrowUp','Enter','Enter','Enter');
  assert.equal(run('music'),"Let's Get Start");
  tap('Escape','Enter');
  assert.equal(run('page'),'options');
  assert.equal(run('music'),'Pause Theme');
  const n=run('game.tick');
  tick(100);
  assert.equal(run('game.tick'),n);
  tap('Escape','Escape');
  assert.equal(run('page'),'game');
  assert.equal(run('music'),"Let's Get Start");
});
test('stage arrows wrap within each row and keep vertical links',async()=>{
  const {run,tap}=await boot();
  tap('Enter','Enter');
  for(const [key,next] of [['Up',5],['Right',4],['Right',5],['Left',4],['Down',1],
    ['Left',0],['Right',1],['Right',0],['Down',3],['Right',2],['Left',3],
    ['Left',2],['Down',6],['Right',6],['Left',6]]) {
    tap('Arrow'+key);
    assert.equal(run('cursor'),next);
  }
});
test('practice offers standard waves, shield, start, difficulty and back',async()=>{
  const {run,tap,labels,tick}=await boot();
  tap('KeyX');
  for(const lang of ['ko','en']) {
    run('config.lang="'+lang+'"; t=pack[config.lang]');
    tick();
    const strings=JSON.parse(read('text.json'))[lang];
    assert.deepEqual(labels.map(l=>l[0]),[
      strings.practice,'< '+strings.wave+' 01 >',strings.shield+'  '+strings.off,
      strings.menu[0],'< '+strings.easy+' >',strings.back,strings.noSave
    ]);
    assert.equal(run('buttons.map(b=>b.i).join()'),'0,1,2,3,4');
    assert.equal(run('buttons.every((b,i)=>b.y===68+i*27)'),true);
  }
  tap('ArrowUp','Enter');
  assert.equal(run('page'),'title');
});
test('Cat only displays the hurt cell during 20 damage ticks',async()=>{
  const {run,draws}=await boot();
  run('game=new CatGame(17);game.practice=true;for(let i=0;i<220;i++)game.step()');
  function check(ticks,sx) {
    draws.length=0;
    run('for(let i=0;i<'+ticks+';i++)game.step();drawGame(game)');
    assert.equal(draws.find(d=>d[0]==='Cat.png')[1],sx);
  }
  check(0,0);check(10,0);check(10,0);
  run('game.damage(1)');
  check(0,16);check(19,16);
  run('game.damage(1)');
  check(1,0);
  run('game.bombs=1;game.bomb()');
  check(0,16);check(20,0);
});
test('boss pose priority and Rabbit 16x24 source cells',async()=>{
  const {run,draws}=await boot();
  for(const name of ['Cat','Dog','Mouse','Snake','Frog','Monkey','Rabbit']) {
    const rabbit=name==='Rabbit';
    for(const [mode,guard,sx] of [['idle',0,0],['jump',0,rabbit?16:0],['idle',0,0],
      ['jump',20,rabbit?32:16],['idle',1,rabbit?32:16],['idle',0,0]]) {
      run('drawBoss('+JSON.stringify({name,mode,guard})+')');
      assert.deepEqual(draws.at(-1).slice(0,5),[name+'.png',sx,0,16,rabbit?24:16]);
    }
  }
});
test('hard survives retries, has its own save, and back revisits difficulty',async()=>{
  const saved={};
  const {run,tap}=await boot(saved);
  tap('Enter');
  assert.equal(run('page'),'difficulty');
  tap('ArrowDown','Enter','Escape');
  assert.equal(run('cursor'),1);
  tap('Enter','Enter','Escape','KeyR');
  assert.equal(run('game.difficulty'),'hard');
  run("game=new CatGame(17,difficulty);for(let i=0;i<220;i++)game.step();game.damage(20);game.p.y=48");
  tap('Enter');
  const next=await boot(saved);
  assert.equal(next.run('config.clearCatHard && !config.clearCat'),true);
  next.tap('KeyX','ArrowDown','ArrowDown','ArrowDown','ArrowRight','ArrowUp','Enter');
  assert.equal(next.run('game.difficulty'),'hard');
});
test('both pickup sprites draw independently',async()=>{
  const {run,draws}=await boot();
  run("start(false);game.items=[{type:'life',x:24,y:40},{type:'bomb',x:80,y:100}];drawGame(game)");
  assert.deepEqual(draws.filter(d=>d[0].startsWith('Pow')).map(d=>d[0]),['Pow2.png','Pow1.png']);
});
test('carrier border follows the warning and scales with the sprite',async()=>{
  const {run,draws}=await boot();
  for(const [age,drop,size,width] of [[-2,'life',16,0],[-.5,'bomb',16,22],[.25,'life',32,38],[1,null,16,0]]) {
    draws.length=0;
    run('ctx.globalAlpha=1;drawMob({tick:0},'+JSON.stringify({age,drop,size,warning:1,kind:'line',x:24,y:20})+')');
    assert.equal(draws.find(d=>d[0]==='SelectHighlight.png')?.[3]||0,width);
    assert.equal(run('ctx.globalAlpha'),1);
  }
});
test('CLEAR is behind the turtle, only highlights inside, and requires a new press',async()=>{
  const saved={};
  const {run,tap,press,draws,labels,tick}=await boot(saved);
  tap('Enter','Enter','Enter');
  run("game=new CatGame(17);for(let i=0;i<220;i++)game.step();game.cat.hp=1;game.p.y=48;game.p.a=Math.PI/2");
  press('KeyZ');
  tick(180);
  assert.equal(run('game.phase'),'goal');
  assert.ok(labels.some(l=>l[0]==='CLEAR' && l[1]===128 && l[2]===48));
  const corners=()=>draws.findIndex(d=>d[0]==='SelectHighlight.png'&&d[1]===104&&d[2]===24);
  assert.ok(corners()>=0 && corners()<draws.findIndex(d=>d[0]==='Tboy.png'));
  press('KeyZ',true);
  tap('Escape');tick(20);tap('Escape');
  run('for(let i=0;i<20;i++)game.step(0,1)');
  tap('Enter');
  assert.equal(corners(),-1);
  assert.equal(run('game.shots.length'),0);
  assert.deepEqual(saved,{});
  run('for(let i=0;i<20;i++)game.step(0,-1)');
  tap('KeyZ');
  assert.equal(run('config.clearCat'),true);
});
test('cleared Cat cannot be hovered, clicked or selected and is skipped in both directions',async()=>{
  const {run,tap,draws,labels,pointer}=await boot();
  run('config.clearCat=true');
  tap('Enter','Enter');
  assert.equal(run('cursor'),1);
  assert.ok(labels.some(l=>l[0]==='CLEAR'));
  pointer('pointermove',192,104);
  assert.ok(!draws.some(d=>d[0]==='SelectHighlight.png'));
  pointer('pointerdown',192,104);
  assert.equal(run('page'),'select');
  for(const [key,i] of [['Left',1],['Right',1],['Up',4],['Right',5],['Down',3],['Up',5]]) {
    tap('Arrow'+key);
    assert.equal(run('cursor'),i);
  }
  run('cursor=0;highlight=true');
  tap('Enter');
  assert.equal(run('page'),'select');
  assert.ok(!draws.some(d=>d[0]==='SelectHighlight.png'));
  tap('Escape','ArrowDown','Enter','Enter');
  assert.equal(run('game.difficulty'),'hard');
});
test('title X and B are independent of bindings and reset preserves options',async()=>{
  const saved={};
  const {run,tap}=await boot(saved);
  run("config.clearCat=config.clearCatHard=true;config.bgm=3;config.keys[5]='KeyV';save()");
  tap('KeyX');
  assert.equal(run('page'),'practice');
  tap('Escape','KeyB');
  assert.equal(run('page'),'resetProgress');
  tap('Enter');
  assert.equal(run('config.clearCat && config.clearCatHard'),true);
  tap('KeyB','ArrowDown','Escape');
  assert.equal(run('config.clearCat && config.clearCatHard'),true);
  tap('KeyB','ArrowDown','Enter');
  const next=await boot(saved);
  assert.equal(next.run('!config.clearCat && !config.clearCatHard'),true);
  assert.equal(next.run('config.bgm'),3);
  assert.equal(next.run('config.keys[5]'),'KeyV');
  next.tap('Enter','Enter','Enter');
  assert.equal(next.run('page'),'game');
});
test('difficulty and practice hover use just the original cursor beside the label',async()=>{
  const {tap,run,pointer,draws}=await boot();
  run('ctx.fillRect=()=>{if(ctx.fillStyle!=="black") throw Error("extra hover rectangle")}');
  for(const [key,y] of [['Enter',124],['KeyX',122]]) {
    tap(key);
    pointer('pointermove',128,y);
    const cursors=draws.filter(d=>d[0]==='Highlight.png');
    assert.equal(cursors.length,1);
    assert.ok(cursors[0][5]<128);
    pointer('pointermove',0,0);
    assert.equal(draws.some(d=>d[0]==='Highlight.png'),false);
    tap('Escape');
  }
});
test('holding pad B cannot confirm reset and X opens practice',async()=>{
  const {run,tick}=await boot();
  run('config.clearCat=true;const padButtons=Array.from({length:16},()=>({pressed:false}));navigator.getGamepads=()=>[{buttons:padButtons,axes:[0,0]}];padButtons[1].pressed=true');
  tick(30);
  assert.equal(run('page'),'resetProgress');
  run('padButtons[1].pressed=false');tick();
  run('padButtons[1].pressed=true');tick();
  assert.equal(run('page'),'title');
  assert.equal(run('config.clearCat'),true);
  run('padButtons[1].pressed=false;padButtons[2].pressed=true');tick();
  assert.equal(run('page'),'practice');
});
