(()=>{
const add=(el,pos,h)=>el.insertAdjacentHTML(pos,h);
document.head.insertAdjacentHTML('beforeend','<style>body.wishonly .tile:not(.wished){display:none!important}.tile.wished::after{content:"★";position:absolute;left:6px;bottom:4px;color:#ffd45c}</style>');
let wish=load('wish',{});
const mark=()=>document.querySelectorAll('#list .tile').forEach(t=>t.classList.toggle('wished',!!wish[ck(t.dataset.s)]));
new MutationObserver(mark).observe($('list'),{childList:true,subtree:true});
add($('filters'),'beforeend','<label><input type="checkbox" id="wonly"> Wishlist only</label>');
$('wonly').onchange=e=>document.body.classList.toggle('wishonly',e.target.checked);

new MutationObserver(()=>{const acts=$('detail').querySelector('.acts');if(!acts||acts.querySelector('.wbtn'))return;const name=curName;
add(acts,'beforeend','<button type="button" class="wbtn"></button><button type="button" class="cry">🔊 Cry</button>');
const w=acts.querySelector('.wbtn'),paint=()=>w.textContent=wish[ck(name)]?'★ Wishlisted':'☆ Wishlist';
w.onclick=()=>{const k=ck(name);wish[k]?delete wish[k]:wish[k]=1;keep('wish',wish);paint();mark()};paint();
acts.querySelector('.cry').onclick=async e=>{try{const s=await get('pokemon-species/'+name);await new Audio(`https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/${s.id}.ogg`).play()}catch(x){e.target.textContent='Cry unavailable'}};
}).observe($('detail'),{childList:true,subtree:true});

add($('teambody'),'beforebegin','<div id="slots">'+['Story','Raids','Online'].map(n=>`<p>${n} <button type="button" data-save="${n}">Save</button> <button type="button" data-load="${n}">Load</button></p>`).join('')+'</div>');
$('slots').onclick=e=>{const b=e.target.closest('button');if(!b)return;const all=load('teams',{}),{save,load:from}=b.dataset;
if(save){all[save]=team;keep('teams',all);b.textContent='Saved ✓';setTimeout(()=>b.textContent='Save',1200)}
else if(all[from]){team.splice(0,team.length,...all[from]);keep('team',team);showTeam()}};

const KEYS=['caught','shiny','team','teams','wish'];
add($('notesbtn'),'afterend','<button type="button" id="exp">Back up</button><button type="button" id="imp">Restore</button>');
$('exp').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(Object.fromEntries(KEYS.map(k=>[k,load(k,null)])))],{type:'application/json'}));a.download='pokedex-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
$('imp').onclick=()=>{const i=document.createElement('input');i.type='file';i.accept='.json';i.onchange=async()=>{try{const d=JSON.parse(await i.files[0].text());
const good=KEYS.filter(k=>d[k]&&typeof d[k]==='object'&&Array.isArray(d[k])===(k==='team'));if(!good.length)throw 0;
if(confirm('Replace your saved progress with this backup?')){good.forEach(k=>keep(k,d[k]));location.reload()}}catch(x){alert('That is not a Pokédex backup file.')}};i.click()};

add(document.querySelector('main p'),'afterend','<p><small>Tip: on the spawn map and in Items, long press for quick info.</small></p>');
mark();
})();

(()=>{
const f=window.fetch.bind(window);
window.fetch=async(u,o)=>{if(!String(u).includes('graphql.pokeapi.co')||!window.caches)return f(u,o);
const key='gql/'+encodeURIComponent(o.body),c=await caches.open('dex-gql');
try{const r=await f(u,o);if(r.ok)await c.put(key,r.clone());return r}catch(e){const hit=await c.match(key);if(hit)return hit;throw e}};

document.head.insertAdjacentHTML('beforeend',`<style>
#tools .card{background:#0e0e10;color:#f1dca7}#tools h2{color:#ffe9a3}#tools .box{background:#17171b;border:1px solid #c9a35a;color:#eef4fb;border-radius:14px;padding:10px}
#tools .row{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:8px 0}#tools .mc{width:104px;text-align:center;border:1px solid #c9a35a;border-radius:12px;padding:6px;font-size:.8rem}#tools .mc>img{width:84px;height:84px;object-fit:contain}#tools .mc .type{font-size:.68rem;margin:2px}#tools .mc .type img{width:14px;height:14px}
#tools .pick label{border:1px solid #c9a35a55;border-radius:12px;padding:6px;text-align:center;width:88px;font-size:.75rem}#tools .pick input{position:absolute;opacity:0}#tools .pick label:has(:checked){border-color:#ffd45c;box-shadow:0 0 10px #ffcc44}#tools .pick img{display:block;margin:auto;width:40px;height:40px}
#tools input[type=range]{width:100%}#tools progress{width:100%;accent-color:#ffd45c}</style>`);
const picks=(name,list,pic)=>'<div class="row pick">'+list.map(([v,n,i],x)=>`<label><input type="radio" name="${name}" value="${v}"${x?'':' checked'}>${pic?`<img alt="" crossorigin="anonymous" src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${i}.png">`:''}${n}</label>`).join('')+'</div>';
document.body.insertAdjacentHTML('beforeend',`<dialog id="tools" aria-label="Tools"><div class="card"><form method="dialog"><button>Close</button></form>
<h2>What can I catch here?</h2><div class="box"><select id="here"></select><div id="hereout"></div></div>
<h2>Counter finder</h2><div class="box"><input id="foe" placeholder="Opponent name"> <button type="button" id="find">Find</button><div id="foeout"></div></div>
<h2>Catch chance</h2><div class="box"><input id="cmon" placeholder="Pokémon name"><p>HP left: <b id="hpv">100%</b><input id="chp" type="range" min="1" max="100" value="100"></p>
${picks('ball',[[1,'Poké Ball','poke-ball'],[1.5,'Great Ball','great-ball'],[2,'Ultra Ball','ultra-ball'],[3,'Dusk (night, cave)','dusk-ball'],[5,'Quick (turn 1)','quick-ball']],true)}
${picks('stat',[[1,'No status'],[1.5,'Paralysis, poison, burn'],[2.5,'Sleep or freeze']])}
<button type="button" id="calc">Calculate</button><div id="cout"></div></div></div></dialog>`);
$('notesbtn').insertAdjacentHTML('afterend','<button type="button" id="toolsbtn">Tools</button>');
const slug=id=>$(id).value.toLowerCase().trim().replace(/ /g,'-');
const mon=async n=>{const s=await get('pokemon-species/'+n);return{s,p:await get('pokemon/'+s.varieties.find(v=>v.is_default).pokemon.name)}};
const types=p=>p.types.map(t=>t.type.name);
const mc=(n,p,extra='')=>`<div class="mc"><img alt="" crossorigin="anonymous" src="${art(p)}"><b>${cap(n)}</b><div>${types(p).map(t=>chip(t)).join(' ')}</div>${extra}</div>`;
const mine=()=>Object.keys(caught).filter(k=>k.startsWith($('game').value+':')).map(k=>k.split(':')[1]);
const seen=()=>Object.entries(load('areas',{})).filter(([k])=>k.startsWith($('game').value+':'));
let ask=0;
$('here').onchange=async()=>{const t=++ask,a=$('here').value,out=$('hereout');if(!a){out.textContent='';return}
const all=seen().filter(([,l])=>l.includes(a)).map(([k])=>k.split(':')[1]).sort(),left=all.filter(n=>!caught[ck(n)]);
out.innerHTML=`<p>${all.length-left.length} of ${all.length} caught</p><progress max="${all.length||1}" value="${all.length-left.length}"></progress><div class="row">Loading…</div>`;
const got=await Promise.all(all.map(async n=>{try{return mc(n,(await mon(n)).p,caught[ck(n)]?'✓ Caught':'Not caught')}catch(e){return `<div class="mc">${cap(n)}</div>`}}));
if(t===ask)out.querySelector('.row').innerHTML=got.join('')};
$('toolsbtn').onclick=()=>{$('here').innerHTML='<option value="">Choose an area</option>'+[...new Set(seen().flatMap(x=>x[1]))].sort().map(a=>`<option>${a}</option>`).join('');$('hereout').textContent='';$('tools').showModal()};
$('find').onclick=async()=>{const out=$('foeout');out.textContent='Loading…';try{const n=slug('foe'),{p}=await mon(n),foe=types(p),weak=Object.keys(CH).filter(a=>mult(a,foe)>1);
const got=(await Promise.allSettled(mine().map(async n=>{const{p}=await mon(n),t=types(p);return{n,p,hit:Math.max(...t.map(a=>mult(a,foe))),take:Math.max(...foe.map(a=>mult(a,t)))}}))).filter(r=>r.status==='fulfilled').map(r=>r.value).sort((a,b)=>b.hit-a.hit||a.take-b.take);
out.innerHTML=`<div class="row">${mc(n,p)}</div><p>Weak to: ${weak.map(t=>chip(t)).join(' ')}</p><h3>Your best picks</h3><div class="row">${got.slice(0,6).map(x=>mc(x.n,x.p,`Deals ×${x.hit}<br>Takes ×${x.take}`)).join('')||'Mark some Pokémon as caught first.'}</div>`}catch(e){out.textContent='Couldn’t load. Check the name and your connection.'}};
$('chp').oninput=()=>$('hpv').textContent=$('chp').value+'%';
$('calc').onclick=async()=>{const out=$('cout'),v=n=>+document.querySelector(`#tools [name=${n}]:checked`).value;out.textContent='Loading…';try{const n=slug('cmon'),{s,p}=await mon(n);
const a=(3-2*$('chp').value/100)/3*s.capture_rate*v('ball')*v('stat'),c=a>=255?1:Math.pow(a/255,.75),need=q=>c>=1?1:Math.ceil(Math.log(1-q)/Math.log(1-c));
out.innerHTML=`<div class="row">${mc(n,p)}</div><h3>${Math.round(c*1000)/10}% per throw</h3><progress max="1" value="${c}"></progress><p>Even odds within ${need(.5)} throws, 90% within ${need(.9)}. Base catch rate: ${s.capture_rate}/255.</p><p><small>Estimate without level or badge effects.</small></p>`}catch(e){out.textContent='Couldn’t load. Check the name and your connection.'}};
})();

(()=>{
const bar=document.querySelector('header .v4bar'),fl=$('filters');
bar.append($('teambtn'),$('cmpbtn'));
fl.append($('resetbtn'));
document.head.insertAdjacentHTML('beforeend','<style>#filters label,#filters #resetbtn{grid-column:1/-1}#filters #resetbtn{height:34px;border-radius:12px}</style>');
$('resetbtn').addEventListener('click',()=>{$('wonly').checked=false;document.body.classList.remove('wishonly')});

const slots=$('slots');
slots.querySelectorAll('p').forEach(p=>p.insertAdjacentHTML('beforeend','<small></small>'));
const preview=()=>{const all=load('teams',{});slots.querySelectorAll('p').forEach(p=>{const t=all[p.querySelector('button').dataset.save];p.querySelector('small').textContent=t?.length?t.map(m=>cap(m.n)).join(', '):'Empty'})};
slots.addEventListener('click',e=>{const n=e.target.dataset.save;if(n&&load('teams',{})[n]?.length&&!confirm(`Replace your saved ${n} team?`))e.stopPropagation()},true);
slots.addEventListener('click',preview);preview();

document.body.insertAdjacentHTML('beforeend','<datalist id="monnames"></datalist>');
['foe','cmon'].forEach(i=>$(i).setAttribute('list','monnames'));
$('toolsbtn').addEventListener('click',async()=>{const d=$('monnames');if(d.childElementCount)return;try{d.innerHTML=(await get('pokemon-species?limit=2000')).results.map(x=>`<option value="${x.name}">`).join('')}catch(e){}});
})();

(()=>{
document.head.insertAdjacentHTML('beforeend',`<style>
#team .card{padding:30px 28px 34px!important}#team h2{margin:6px 0}
#slotbox{flex:none;margin:0 0 6px;border:1px solid #c9a35a;border-radius:12px;background:#0e0e10;color:#f1dca7}#slotbox summary{padding:6px 12px;font-weight:700;cursor:pointer}
#slots p{display:grid;grid-template-columns:1fr auto auto;gap:2px 6px;align-items:center;margin:0;padding:5px 10px;border-top:1px solid #c9a35a44;font-size:.85rem;font-weight:700}
#slots p small{grid-column:1/-1;font-weight:400;font-size:.72rem;color:#eef4fb}
#slots button{height:28px!important;min-height:0!important;width:auto;margin:0;padding:0 12px;border-radius:14px;font-size:.75rem}
#teambody .tgrid{gap:6px}#teambody .tgrid img{width:72px;height:72px;object-fit:contain}#teambody .tgrid>*{padding:6px}
</style>`);
const box=document.createElement('details');box.id='slotbox';box.innerHTML='<summary>Saved teams</summary>';
$('slots').before(box);box.append($('slots'));
})();


/* 4.5: suggestions, layout fixes, compare */
(()=>{
const sprite=id=>`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
document.head.insertAdjacentHTML('beforeend',`<style>
.sg{position:relative;flex:1 1 160px;min-width:0}.sg input{width:100%;box-sizing:border-box}
.sglist{position:absolute;z-index:30;left:0;right:0;top:100%;max-height:260px;overflow-y:auto;margin-top:4px;padding:4px;background:#0e0e10;border:1px solid #d8ae45;border-radius:14px;box-shadow:0 0 14px #ffcc4455}
.sglist[hidden]{display:none}
.sglist button{display:flex;align-items:center;gap:10px;width:100%;height:auto!important;min-height:44px;margin:2px 0;padding:2px 10px;border-radius:12px;text-align:left;color:#fbeeb8;white-space:normal}
.sglist img{width:40px;height:40px;flex:none;image-rendering:pixelated}
.v4 .f .sg{flex:1 1 140px}
.v4 select,.v4 .f>*{text-overflow:ellipsis}.v4 .f select{min-width:0}
.v4 .view{display:flex;align-items:flex-start;justify-content:center;background:#0c0c0e;overflow:auto}
.v4 .view svg{margin:auto}
#teambody .tgrid img{width:auto;height:auto}#teambody .tgrid>div>img:first-child,#teambody .tgrid .art img{width:72px;height:72px;object-fit:contain}
#teambody .tgrid .type img,#teambody .tgrid .ti{width:16px;height:16px}
#teambody .tgrid .type{font-size:.72rem;max-width:100%}
</style>`);
let all=null;
const loadAll=async()=>all??=(await get('pokemon-species?limit=2000')).results.map(x=>({n:x.name,id:x.url.split('/').at(-2)}));
const NO=['sword','violet'];
/* turns a text box into a box with a drop-down of pictures; pool() returns [{n,id}] */
window.suggest=(input,pool,choose)=>{
 const wrap=document.createElement('div');wrap.className='sg';input.before(wrap);wrap.append(input);
 const box=document.createElement('div');box.className='sglist';box.hidden=true;wrap.append(box);
 input.removeAttribute('list');input.autocomplete='off';
 const show=async()=>{const q=input.value.toLowerCase().trim().replace(/ /g,'-');
  if(q.length<2){box.hidden=true;return}
  let list;try{list=await pool()}catch(e){box.hidden=true;return}
  const hits=list.filter(x=>x.n.includes(q)).sort((a,b)=>(b.n.startsWith(q))-(a.n.startsWith(q))||a.n.localeCompare(b.n)).slice(0,8);
  box.innerHTML=hits.map(x=>`<button type="button" data-n="${x.n}"><img alt="" loading="lazy" crossorigin="anonymous" src="${sprite(x.id)}"><span>${cap(x.n)}</span></button>`).join('');
  box.hidden=!hits.length};
 input.addEventListener('input',show);
 box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;input.value=cap(b.dataset.n);box.hidden=true;choose&&choose(b.dataset.n)});
 document.addEventListener('click',e=>{if(!wrap.contains(e.target))box.hidden=true});
 return wrap};
const inGame=async()=>{const g=M.q('.g').value,names=new Set(Object.values(SPAWNS[g]).flat()),list=await loadAll();return list.filter(x=>names.has(x.n))};
suggest(M.q('.s'),inGame,()=>M.q('.s').dispatchEvent(new Event('input',{bubbles:true})));
suggest($('foe'),loadAll);suggest($('cmon'),loadAll);
$('monnames')?.remove();
const r=M.q('.r');r.querySelector('[value=pseudo]').textContent='Pseudo-legend.';
})();


/* 4.5: compare redesign */
(()=>{
document.head.insertAdjacentHTML('beforeend',`<style>
#cmp .card{padding:14px}#cmp .slots{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:start;margin:8px 0}
#cmp .vs{align-self:center;font-weight:800;color:#ffd45c;text-shadow:0 0 8px #ffcc44}
#cmp .fighter{border:2px solid var(--a,#c9a35a);border-radius:16px;padding:8px;text-align:center;background:linear-gradient(150deg,color-mix(in srgb,var(--a,#c9a35a) 30%,#0b0b0d),#0b0b0d 60%,color-mix(in srgb,var(--b,#c9a35a) 30%,#0b0b0d));box-shadow:0 0 12px color-mix(in srgb,var(--a,#c9a35a) 60%,transparent)}
#cmp .fighter img{width:96px;height:96px;object-fit:contain}#cmp .fighter b{display:block;margin:2px 0 4px}#cmp .fighter .type{font-size:.68rem;margin:2px}#cmp .fighter .type img{width:14px;height:14px}
#cmp .empty{min-height:150px;display:flex;align-items:center;justify-content:center;color:#c9a35a;border:2px dashed #c9a35a88;border-radius:16px}
#cmp .bars td{padding:3px 4px}#cmp .bar{height:8px;border-radius:4px;background:#2a2a2e;overflow:hidden}#cmp .bar i{display:block;height:100%;background:linear-gradient(90deg,#c9a35a,#ffe08a)}
#cmp .total{margin-top:6px;text-align:center;font-weight:800;color:#ffe9a3}
</style>`);
const card=$('cmp').querySelector('.card'),old=card.querySelector('.tgrid'),plist=$('plist');
plist.hidden=true;old.hidden=true;
card.insertAdjacentHTML('beforeend','<div class="slots"><div class="sg0"><input id="cmpa" placeholder="First Pokémon" aria-label="First Pokémon"><div id="fa" class="empty">Pick a Pokémon</div></div><div class="vs">VS</div><div class="sg0"><input id="cmpb" placeholder="Second Pokémon" aria-label="Second Pokémon"><div id="fb" class="empty">Pick a Pokémon</div></div></div>');
const out=$('cmpout');card.append(out);
const tintOf=ty=>`--a:${TC[ty[0]]||'#c9a35a'};--b:${TC[ty.at(-1)]||'#c9a35a'}`;
const STATS=['hp','attack','defense','special-attack','special-defense','speed'],data=[null,null];
const resolve=async n=>{const s=await get('pokemon-species/'+n);return get('pokemon/'+s.varieties.find(v=>v.is_default).pokemon.name)};
const draw=i=>{const p=data[i],box=$(i?'fb':'fa');if(!p){box.className='empty';box.removeAttribute('style');box.textContent='Pick a Pokémon';return}
 const ty=p.types.map(t=>t.type.name);box.className='fighter';box.setAttribute('style',tintOf(ty));
 box.innerHTML=`<img alt="" crossorigin="anonymous" src="${art(p)}"><b>${cap(p.name)}</b>${ty.map(t=>chip(t)).join('')}`};
const versus=()=>{if(!data[0]||!data[1]){out.innerHTML='';return}
 const v=(p,k)=>p.stats.find(x=>x.stat.name===k).base_stat,tot=p=>STATS.reduce((a,k)=>a+v(p,k),0);
 out.innerHTML=`<div class="box"><table class="bars">${STATS.map(k=>`<tr>${[0,1].map(i=>`<td class="${v(data[i],k)>v(data[1-i],k)?'win':''}">${v(data[i],k)}<div class="bar"><i style="width:${Math.min(100,v(data[i],k)/2)}%"></i></div></td>`).join(`<th>${nice(k)}</th>`)}</tr>`).join('')}</table><p class="total">Total: ${tot(data[0])} vs ${tot(data[1])}</p></div>
 <h3>Weak to</h3><div class="slots">${data.map(p=>`<div>${Object.keys(CH).filter(a=>mult(a,p.types.map(t=>t.type.name))>1).map(a=>chip(a)).join('')||'Nothing'}</div>`).join('<span></span>')}</div>`};
[['cmpa',0],['cmpb',1]].forEach(([id,i])=>{
 const pick=async n=>{try{data[i]=await resolve(n)}catch(e){data[i]=null}draw(i);versus()};
 suggest($(id),async()=>{const l=await get('pokemon-species?limit=2000');return l.results.map(x=>({n:x.name,id:x.url.split('/').at(-2)}))},pick)});
})();


/* 4.5: header layout */
(()=>{
const bar=document.querySelector('header .v4bar'),menu=$('menu'),spawn=bar.children[0],items=bar.children[1];
document.head.insertAdjacentHTML('beforeend',`<style>
header .v4bar{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
header .v4bar button{height:34px;padding:0 4px;font-size:.78rem;gap:4px;min-width:0}
header .v4bar svg{width:15px;height:15px;flex:none}
#more{margin-top:8px;padding:8px;border:1px solid #c9a35a;border-radius:16px;background:#121216;display:grid;grid-template-columns:1fr 1fr;gap:6px}
#more[hidden]{display:none}#more>*{height:34px;border-radius:12px}
</style>`);
const more=document.createElement('div');more.id='more';more.hidden=true;
[spawn,items,$('notesbtn'),$('exp'),$('imp')].forEach(b=>more.append(b));
bar.append($('menubtn'),$('toolsbtn'),$('cmpbtn'),$('teambtn'));
const moreBtn=document.createElement('button');moreBtn.type='button';moreBtn.id='morebtn';moreBtn.textContent='More ▾';moreBtn.setAttribute('aria-expanded','false');
bar.append(moreBtn);bar.style.gridTemplateColumns='repeat(4,1fr)';moreBtn.style.gridColumn='1/-1';
bar.after(more);
moreBtn.onclick=()=>{more.hidden=!more.hidden;moreBtn.setAttribute('aria-expanded',!more.hidden);moreBtn.textContent=more.hidden?'More ▾':'Less ▴'};
more.addEventListener('click',e=>{if(e.target.closest('button')){more.hidden=true;moreBtn.textContent='More ▾';moreBtn.setAttribute('aria-expanded','false')}});
})();

(()=>{ $('menu').prepend($('game'),$('dex')); })();


/* 4.5: Guide (Sword and its DLCs, first batch) */
(()=>{
const GUIDE={
 'max-mushrooms':{name:'Max Mushrooms',icon:'max-mushrooms',text:'Needed to make Max Soup in the Isle of Armor. Three come from the story. After that they are scarce and may not come back, even after Max Raid Battles.',
  spots:[['Brawlers\' Cave','Look around the cave for a large glowing mushroom.'],['Warm-Up Tunnel','Check the corners of the tunnel.'],['Courageous Cavern','Explore every nook of the cavern.'],['Forest of Focus','Search the forest, close to the big open area with a rock in the middle.']]},
 'net-ball':{name:'Net Ball',icon:'net-ball',text:'Works better on Water- and Bug-type Pokémon. Sold in the lower Motostoke Poké Mart, and at Wild Area Watt Traders for 50 Watts. Hulbury has a one-time pickup.',
  spots:[['Motostoke','Lower Poké Mart.'],['Hulbury','One-time item.'],['Snowslide Slope','Watt Trader in the Crown Tundra, 50 Watts.']]}
};
const STEPS=[['Isle of Armor','Complete the three trials: Slowpoke, Max Mushrooms and a Dynamax battle.']];
const done=load('guide',{});
document.head.insertAdjacentHTML('beforeend',`<style>
#guide .card{background:#0e0e10;color:#f1dca7}#guide h2,#guide h3{color:#ffe9a3}
#guide .tabs{display:flex;gap:6px;margin:8px 0}#guide .tabs button{flex:1;height:34px;border-radius:12px}#guide .tabs .on{box-shadow:0 0 10px #ffcc44}
#guide .cards{display:grid;grid-template-columns:1fr 1fr;gap:8px}#guide .gc{display:flex;align-items:center;gap:8px;height:auto;min-height:56px;white-space:normal;text-align:left;border-radius:14px}
#guide .gc img{width:40px;height:40px;image-rendering:pixelated;flex:none}
#guide .gmap{border:1px solid #d8ae45;border-radius:12px;overflow:auto;max-height:50vh;background:#0c0c0e;margin:8px 0}#guide svg{display:block;width:100%;height:auto}
#guide .step{display:flex;gap:10px;align-items:flex-start;padding:6px 0;border-bottom:1px solid #c9a35a33}#guide .step input{width:22px;height:22px;flex:none}
#guide .note{margin:6px 0;padding:8px;border:1px solid #c9a35a55;border-radius:12px}
</style>`);
document.body.insertAdjacentHTML('beforeend','<dialog id="guide" aria-label="Guide"><div class="card"><form method="dialog"><button>Close</button></form><h2>Guide</h2><p><small>Sword and its DLCs. Icons sit on the area, and the note tells you where to look.</small></p><div class="tabs"><button type="button" data-t="items" class="on">Items</button><button type="button" data-t="walk">Walkthrough</button></div><div id="gbody"></div></div></dialog>');
const icon=n=>`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${n}.png`;
const body=$('gbody');let tab='items',pick='';
const find=area=>Object.entries(IMG).find(([k,v])=>v[5]&&v[5][area]);
const mapFor=(k)=>{const g=GUIDE[k],pins=g.spots.map(s=>({s,at:find(s[0])})).filter(x=>x.at);if(!pins.length)return '<p>No map position for these places yet.</p>';
 const name=pins[0].at[0],[file,w,h,iw,ih,at]=IMG[name],u=w/100;
 return `<p><b>${name}</b></p><div class="gmap"><svg viewBox="0 0 ${w} ${h}"><image href="maps/${file}" width="${iw}" height="${ih}"/>${pins.filter(x=>x.at[0]===name).map(x=>{const[X,Y]=at[x.s[0]];return `<g><circle cx="${X}" cy="${Y}" r="${4.2*u}" fill="#0b0b0d" stroke="#ffd45c" stroke-width="${u/2}"/><image crossorigin="anonymous" href="${icon(g.icon)}" x="${X-3.2*u}" y="${Y-3.2*u}" width="${6.4*u}" height="${6.4*u}"/><title>${x.s[0]}</title></g>`}).join('')}</svg></div>`};
const draw=()=>{
 if(tab==='walk'){body.innerHTML=STEPS.map((s,i)=>`<label class="step"><input type="checkbox" data-i="${i}"${done[i]?' checked':''}><span><b>${s[0]}</b><br>${s[1]}</span></label>`).join('');return}
 if(!pick){body.innerHTML='<div class="cards">'+Object.entries(GUIDE).map(([k,g])=>`<button type="button" class="gc" data-k="${k}"><img alt="" crossorigin="anonymous" src="${icon(g.icon)}"><span>${g.name}</span></button>`).join('')+'</div>';return}
 const g=GUIDE[pick];body.innerHTML=`<button type="button" data-back="1">← All items</button><h3>${g.name}</h3><p>${g.text}</p>${mapFor(pick)}${g.spots.map(s=>`<div class="note"><b>${s[0]}</b><br>${s[1]}</div>`).join('')}`};
$('guide').querySelector('.tabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;tab=b.dataset.t;pick='';$('guide').querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('on',x===b));draw()};
body.addEventListener('click',e=>{const c=e.target.closest('[data-k]');if(c){pick=c.dataset.k;draw();return}if(e.target.closest('[data-back]')){pick='';draw()}});
body.addEventListener('change',e=>{const i=e.target.dataset.i;if(i==null)return;e.target.checked?done[i]=1:delete done[i];keep('guide',done)});
const btn=document.createElement('button');btn.type='button';btn.id='guidebtn';btn.textContent='Guide';btn.onclick=()=>{tab='items';pick='';$('guide').querySelectorAll('.tabs button').forEach((x,n)=>x.classList.toggle('on',!n));draw();$('guide').showModal()};
$('more').prepend(btn);
})();
