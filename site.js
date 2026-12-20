'use strict';
const $ = (q, parent=document) => parent.querySelector(q);
const $$ = (q, parent=document) => [...parent.querySelectorAll(q)];
const el = (tag, attrs={}, text='') => {
  const node=document.createElement(tag);
  for (const [k,v] of Object.entries(attrs)) node.setAttribute(k,v);
  if (text) node.textContent=text;
  return node;
};

const burger=$('.hamburger'), portfolio=$('.portfolio');
function menu(button, open) {
  button.setAttribute('aria-expanded',String(open));
  document.getElementById(button.getAttribute('aria-controls')).classList.toggle('open',open);
}
for (const trigger of [burger,portfolio]) trigger.addEventListener('click', () => {
  menu(trigger,trigger.getAttribute('aria-expanded')!=='true');
});
document.addEventListener('click',e=>{
  if (!e.target.closest('.more')) menu(portfolio,false);
  if (!e.target.closest('header')) menu(burger,false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    for(const node of [portfolio,burger]){
      if(node.getAttribute('aria-expanded')==='true'){ menu(node,false); node.focus(); break; }
    }
  }
});
const header=$('header');
function shade(){header.classList.toggle('solid-bg',window.scrollY>32);}
window.addEventListener('scroll',shade,{passive:true});shade();

const slides=$$('[data-slide]');
if(slides.length){
  let current=0,revision=0;
  const places=['threepines','ridge','convoy','market'];
  function show(i){
    current=(i+places.length)%places.length;
    const selected=slides[current], key=places[current], id=++revision;
    slides.forEach(node=>node.setAttribute('aria-pressed',String(node===selected)));
    $('#place').textContent=selected.getAttribute('aria-label').slice(5);
    $('#counter').firstChild.nodeValue='0'+(current+1)+' ';
    const next=el('img',{class:'cover incoming',alt:$('#place').textContent+' in Haven'});
    next.onload=()=>{
      if(id!==revision)return;
      const parent=$('.backdrop'), old=$$('img',parent);
      parent.append(next);
      requestAnimationFrame(()=>requestAnimationFrame(()=>next.classList.remove('incoming')));
      setTimeout(()=>old.forEach(image=>image.remove()),700);
    };
    next.srcset='media/haven/'+key+'-sharp.webp 960w, media/haven/'+key+'-sharp-hd.webp 1920w';
    next.src='media/haven/'+key+'-sharp.webp';
  }
  for(const button of slides)button.onclick=()=>show(+button.dataset.slide);
  for(const button of $$('[data-step]'))button.onclick=()=>show(current+(+button.dataset.step));
  $('.slider').onkeydown=e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();show(current+(e.key==='ArrowRight'?1:-1));slides[current].focus();
    }
  };
}

function modal(label){
  const d=el('dialog',{'aria-label':label});
  const close=el('button',{class:'close','aria-label':'Close'},'×');
  close.onclick=()=>d.close();
  d.append(close);
  document.body.append(d);
  d.addEventListener('click',e=>{
    if(e.target===d)d.close();
  });
  d.onclose=()=>{
    $('video',d)?.pause();d.remove();
    document.documentElement.classList.remove('viewing');
  };
  document.documentElement.classList.add('viewing');
  return d;
}
function play(file,title,poster){
  const d=modal(title);
  const video=el('video',{src:file,controls:'',playsinline:'','aria-label':title});
  if(poster)video.poster=poster;
  const panel=el('div',{class:'film'});
  const haven=file.endsWith('/media/haven/haven.mp4');
  panel.append(video,el('p',{},title),el('a',{href:haven?'media/haven/haven-4k.mp4':file,download:''},haven?'Download 4K ↓':'Save video ↓'));
  d.append(panel);d.showModal();
  video.play().catch(()=>{});
}
for(const a of $$('[data-film]'))a.onclick=e=>{
  e.preventDefault();play(a.href,'Haven  /  Unity cinematic  ·  00:16','media/haven/ridge-sharp-hd.webp');
};
let manifest=[],active=[],filter='all';
function openPhoto(item,group){
  const d=modal('Image viewer');
  const box=el('div',{class:'viewer'});
  const image=el('img'), label=el('p',{'aria-live':'polite'});
  const prev=el('button',{'aria-label':'Previous image',class:'prev'},'‹');
  const next=el('button',{'aria-label':'Next image',class:'next'},'›');
  const sharp=el('button',{},'Sharp'),soft=el('button',{},'Depth of field');
  const save=el('a',{download:''});
  const controls=el('div',{class:'view-controls'}),effect=el('div',{class:'effect'});
  effect.append(sharp,soft);controls.append(label,effect,save);
  const stage=el('div',{class:'stage'});stage.append(image,prev,next);
  box.append(stage,controls);d.append(box);
  let focus=false;
  function update(){
    const blurred=Boolean(focus&&item.depth);
    image.alt=item.alt||item.title;
    image.src=blurred?item.depth:item.src;
    sharp.setAttribute('aria-pressed',String(!blurred));
    soft.setAttribute('aria-pressed',String(blurred));
    effect.hidden=!item.depth;
    label.textContent=item.title+'  /  '+(item.kind||'Preview');
    save.href=image.src;save.textContent=item.depth?'Save 4K ↓':'Save image ↓';
    if(item.id)save.download=item.id+(blurred?'-depth':'-sharp')+'-4k.webp';
    else save.download='';
  }
  function step(dir){item=group[(group.indexOf(item)+dir+group.length)%group.length];update();}
  prev.onclick=()=>step(-1);next.onclick=()=>step(1);
  if(group.length<2)prev.hidden=next.hidden=true;
  sharp.onclick=()=>{focus=false;update();};soft.onclick=()=>{focus=true;update();};
  d.onkeydown=e=>{
    if(e.key==='ArrowLeft')step(-1);
    if(e.key==='ArrowRight')step(1);
  };
  let x;stage.ontouchstart=e=>x=e.touches[0].clientX;
  stage.ontouchend=e=>{const delta=e.changedTouches[0].clientX-x;if(Math.abs(delta)>70)step(delta<0?1:-1);};
  update();d.showModal();
}
function tile(item,group){
  const b=el('button',{class:'tile'}),wrap=el('span',{class:'art'});
  const media=item.type==='video'?el('video',{preload:'metadata',muted:''}):el('img',{loading:'lazy',alt:item.alt||item.title});
  media.src=item.preview||item.src;
  wrap.append(media,el('span',{'aria-hidden':'true'},item.type==='video'?'▶':'↗'));
  b.append(wrap,el('strong',{},item.title),el('small',{},item.kind+(item.depth?'  ·  4K':'') ));
  b.onclick=()=>item.type==='video'?play(item.src,item.title):openPhoto(item,group);
  return b;
}
function refresh(){
  active=manifest.filter(m=>m.group!=='film'&&(filter==='all'||filter===m.group));
  $('#gallery').replaceChildren(...active.map(m=>tile(m,active.filter(a=>a.type!=='video'))));
  $$('[data-group]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.group===filter)));
}
if($('#gallery')){
  const input=$('#files'), drop=$('#drop'), selected=[];
  async function init(){
    const res=await fetch('media.json?v=haven1');
    if(!res.ok)throw Error();
    manifest=await res.json();
    refresh();
    function deepLink(){
      const selected=manifest.find(m=>m.id&&'#'+m.id===location.hash);
      if(selected&&!$('dialog'))openPhoto(selected,active.includes(selected)?active.filter(i=>i.type==='image'):manifest.filter(m=>m.group==='unity'));
    }
    deepLink();window.addEventListener('hashchange',deepLink);
    for(const b of $$('[data-group]'))b.onclick=()=>{filter=b.dataset.group;refresh();};
    $('#export').disabled=false;
  }
  init().catch(()=>$('#gallery').textContent='Gallery unavailable. Please reload this page.');
  function add(files){
    for(const file of files){
      if(!/^(image|video)\//.test(file.type))continue;
      const item={type:file.type.startsWith('video')?'video':'image',src:'media/'+encodeURIComponent(file.name),title:file.name,kind:'Local preview'};
      selected.push(item);
      const copy={...item,src:URL.createObjectURL(file)};
      $('#preview').append(tile(copy,[copy]));
    }
    $('#status').textContent=selected.length+' local files selected.';
  }
  input.onchange=()=>add(input.files);drop.ondragover=e=>e.preventDefault();
  drop.ondrop=e=>{e.preventDefault();add(e.dataTransfer.files);};
  $('#export').onclick=()=>{
    const extra=selected.map(i=>({...i,group:'development',kind:'Development screenshot'}));
    const items=new Map([...manifest,...extra].map(i=>[i.src,i]));
    const href=URL.createObjectURL(new Blob([JSON.stringify([...items.values()],null,2)],{type:'application/json'}));
    el('a',{href,download:'media.json'}).click();setTimeout(()=>URL.revokeObjectURL(href),1000);
  };
}
