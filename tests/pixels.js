// HTTP only. Compare decoded PNG bytes to the real game renderer in this tab.
// No Unity player capture is used. Coordinates use Title and StageCat transforms.
'use strict';
const result=document.querySelector('#report');
async function checkPixels() {
  await initialized;
  if(!ready) throw Error('Resources');
  const refs={};
  const names=['Logo','Space','Player/Tboy','Bullet','Enemies/Mon6','Enemies/Mon2','Enemies/Mon4','Player/Pow1','Player/Pow2','SelectBar',
    'Enemies/Boss/Cat','Enemies/Boss/Dog','Enemies/Boss/Frog','Enemies/Boss/Monkey','Enemies/Boss/Mouse','Enemies/Boss/Snake'];
  await Promise.all(names.map(async name=>{
    const img=new Image();
    img.src='Unity_Origin/Assets/Resources/Images/'+name+'.png';
    await img.decode();
    const c=document.createElement('canvas');
    c.width=img.width;c.height=img.height;
    const o=c.getContext('2d');
    o.drawImage(img,0,0);
    refs[name.split('/').pop()]=o.getImageData(0,0,c.width,c.height);
  }));
  // Verify the collision masks directly against the original alpha channels.
  const masks=Object.entries(CatGame.masks).map(([key,bits])=>[key.slice(0,-1),Number(key.at(-1)),bits]);
  masks.push(['Pow2',0,CatGame.masks.Pow10],['Bullet',1,CatGame.masks.Bullet0]);
  for(const [name,cell,bits] of masks) {
    const img=refs[name], width=name==='Bullet'?6:16;
    for(let y=0;y<bits.length;y++) for(let x=0;x<width;x++) {
      const alpha=img.data[4*(y*img.width+cell*width+x)+3];
      if(Boolean(alpha)!==Boolean(bits[y]&(1<<x))) throw Error(name+' mask '+cell+' '+x+','+y);
    }
  }
  const text=[masks.length+' alpha masks OK'];
  let total=0, diff=0;
  const rgba=(img,x,y)=>{
    const k=(y*img.width+x)*4;
    return img.data[k+3] ? (img.data[k]<<16)|(img.data[k+1]<<8)|img.data[k+2] : 0;
  };
  function compare(label,x,y,w,h,expected) {
    const got=ctx.getImageData(x*scale,y*scale,w*scale,h*scale);
    let bad=0;
    for(let j=0;j<got.height;j++) for(let i=0;i<got.width;i++) {
      if(rgba(got,i,j)!==expected(i,j)) bad++;
    }
    diff+=bad; total+=got.width*got.height;
    if(bad) text.push(label+' Δ '+bad);
  }
  function sprite(name,x,y,w,h,sx=0,sy=0) {
    compare(name,x,y,w,h,(i,j)=>rgba(refs[name],sx+Math.floor(i/scale),sy+Math.floor(j/scale)));
  }
  function blank(){rect(0,0,256,224,'black');}
  config.clearCat=false;
  config.lang='ko'; t=pack.ko;
  highlight=false;
  for(const factor of [2,3,4]) {
    scale=factor;
    canvas.width=256*scale;canvas.height=224*scale;
    ctx.setTransform(scale,0,0,scale,0,0);
    ctx.imageSmoothingEnabled=false;
    const initial=diff;
    blank();page='title';menus();
    sprite('Logo',53,15,164,92);
    for(const [lang,word] of [['ko','시작'],['en','START']]) {
      config.lang=lang;
      blank();label(word,128,138,white,12,70);
      const ink=ctx.getImageData(0,0,canvas.width,canvas.height);
      let count=0,gray=0;
      for(let k=0;k<ink.data.length;k+=4) {
        const value=ink.data[k];
        if(value) count++;
        if(value && Math.abs(value-252)>1) gray++;
      }
      if(!count||gray) {text.push(lang+' glyphs '+count+' / intermediate '+gray);diff++;}
    }
    config.lang='ko';
    blank();page='select';menus();
    const portraits=[['Cat',192,104,0x004058],['Dog',64,104,0xa81000],['Frog',96,168,0x005800],
      ['Monkey',160,168,0x503000],['Mouse',96,40,0x940084],['Snake',160,40,0x008888]];
    for(const [name,x,y,tint] of portraits) {
      compare(name,x-24,y-24,48,48,(i,j)=>{
        const u=Math.floor(i/scale),v=Math.floor(j/scale);
        if(u<12||u>=36||v<12||v>=36) return rgba(refs.SelectBar,u,v)&tint;
        const src=n=>Math.floor((n-12*scale+.5)*16/(24*scale)-1e-8);
        return rgba(refs[name],src(i),src(j));
      });
    }
    for(const scroll of [0,133,239]) {
      blank();stars(scroll);
      compare('Space',0,0,256,224,(i,j)=>rgba(refs.Space,Math.floor(i/scale),(Math.floor(j/scale)+248-scroll)%240));
    }
    const g=new CatGame();
    g.scroll=0;
    g.shots=[{x:40,y:100,hot:false},{x:50,y:100,hot:true}];
    g.red=[{x:60,y:100}];
    blank();drawGame(g);
    sprite('Tboy',120,164,16,24);
    for(const x of [40,50,60]) sprite('Bullet',x-3,97,6,6,x===60?6:0);
    let lanes=0;
    for(const side of ['top','bottom','left','right']) for(const kind of ['line','big']) {
      const length=['top','bottom'].includes(side)?256:224;
      const count=length/(kind==='big'?32:16);
      for(const m of CatGame.formation([kind,side,count,6])) {
        // Bring the off-screen spawn into view without changing its lane or angle.
        if(['top','bottom'].includes(m.side)) m.y=112; else m.x=128;
        m.age=1;
        blank();drawMob(g,m);
        compare(m.side,m.x-m.size/2,m.y-m.size/2,m.size,m.size,(i,j)=>{
          const u=Math.floor(i*16/(scale*m.size)),v=Math.floor(j*16/(scale*m.size));
          const [x,y]={top:[u,v],bottom:[15-u,15-v],left:[15-v,u],right:[v,15-u]}[m.side];
          return rgba(refs.Mon6,x,y);
        });
        lanes++;
      }
    }
    if(lanes!==90) throw Error('Mon6 lanes '+lanes);
    text.push(factor+'× · Mon6 '+lanes+' · Δ '+(diff-initial));
  }
  for(const face of ['Dot','Arcade']) {
    const ok=[...document.fonts].some(f=>f.family===face&&f.status==='loaded');
    text.push(face+' '+(ok?'OK':'FAIL'));
    if(!ok) diff++;
  }
  result.textContent=[diff?'FAIL':'PASS',...text,total.toLocaleString()+' RGB pixels tested'].join('\n');
}
checkPixels().catch(e=>{result.textContent='FAIL '+e.message;});
