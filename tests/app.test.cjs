// Exercise the offline scripts with a simulated clock, input and storage.
// Rendering and audio playback still need a browser.
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const read=file=>fs.readFileSync(__dirname+'/../web/'+file,'utf8');
async function boot(saved={}) {
  const events={};
  const noop=()=>{};
  const ctx={save:noop,restore:noop,translate:noop,rotate:noop,scale:noop,
    fillRect:noop,fillText:noop,drawImage:img=>assert.ok(img.src)};
  let frame,clock=0;
  const canvas={getContext:()=>ctx,addEventListener:(k,f)=>events[k]=f};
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
  const tick=(n=1)=>{while(n--) frame(clock+=20);};
  const press=(code,repeat=false)=>events.keydown({code,repeat,preventDefault:noop});
  const tap=(...codes)=>codes.forEach(code=>{press(code);events.keyup({code});tick();});
  tick();
  return {run,tap,tick,press};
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
  tap('Enter','Enter');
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
  run("game.finish('clear')");
  tick(100);
  assert.equal(run('page'),'title');
  assert.equal((await boot(saved)).run('config.clearCat'),true);
});
test('boss practice, invincibility and isolated save',async()=>{
  const saved={};
  const {run,tap,tick}=await boot(saved);
  tap('ArrowDown','Enter','ArrowLeft','ArrowDown','Enter','ArrowDown','Enter');
  tick(230);
  assert.equal(run('game.phase'),'boss');
  assert.equal(run('game.practice'),true);
  run("game.finish('clear')");
  tick(100);
  assert.equal(run('page'),'practice');
  assert.deepEqual(saved,{});
});
test('options and key rebinding persist',async()=>{
  const saved={};
  const {tap}=await boot(saved);
  tap('ArrowUp','Enter','Enter','ArrowDown','Enter','ArrowDown','Enter','Enter','KeyQ');
  const {run}=await boot(saved);
  assert.equal(run('config.keys[0]'),'KeyQ');
  assert.equal(run('config.sound'),false);
  assert.equal(run('config.lang'),'en');
});
