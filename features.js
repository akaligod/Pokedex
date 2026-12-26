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

const KEYS=['caught','shiny','team','teams','wish','walk'];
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
const{M,SPAWNS}=window.SM;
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


/* 4.5: Guide (Sword and its DLCs) */
(()=>{
const{IMG}=window.SM;
const POCKETS=[['pokeballs','Poké Balls'],['medicine','Medicine'],['berries','Berries'],['battle','Battle items'],['misc','Other items']];
const WALK={'Galar':[
'Meet Hop in Postwick, visit Wedgehurst and pick Grookey, Scorbunny or Sobble.','Get through the Slumbering Weald, then receive your Pokédex.','Cross the Wild Area to Motostoke and join the Gym Challenge.',
'Turffield: beat Milo (Grass). Weak to Fire, Flying, Ice, Poison and Bug.','Hulbury: beat Nessa (Water). Weak to Grass and Electric.','Motostoke: beat Kabu (Fire). Weak to Water, Ground and Rock.',
'Stow-on-Side: beat Bea (Fighting). Weak to Flying, Psychic and Fairy.','Ballonlea: beat Opal (Fairy). Weak to Poison and Steel.','Circhester: beat Gordie (Rock). Weak to Water, Grass, Fighting, Ground and Steel.',
'Spikemuth: beat Piers (Dark). Weak to Fighting, Bug and Fairy.','Hammerlocke: beat Raihan (Dragon). Bring Ice, Dragon or Fairy moves.','Win the Champion Cup, face Eternatus and beat Champion Leon.','After the story, follow the Sword and Shield hero storyline.'],
'Isle of Armor':['Arrive with the Armor Pass and join the Master Dojo.','Trial 1: catch the three Galarian Slowpoke.','Trial 2: collect three Max Mushrooms.','Trial 3: win the Dynamax battle.','Raise Kubfu and take on the Tower of Darkness or the Tower of Waters.'],
'Crown Tundra':['Arrive with the Crown Pass and meet Peony and Peonia.','Explore Freezington and investigate Calyrex.','Track down the Regi giants.','Chase the Galarian Articuno, Zapdos and Moltres.','Take on Dynamax Adventures in the Max Lair.']};
const done=load('walk',{});
document.head.insertAdjacentHTML('beforeend',`<style>
#guide .card{background:#0e0e10;color:#f1dca7}#guide h2,#guide h3{color:#ffe9a3}
#guide .row{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}#guide .row button{flex:1 1 90px;height:34px;border-radius:12px;margin:0}#guide .on{box-shadow:0 0 10px #ffcc44}
#guide .cards{display:grid;grid-template-columns:1fr 1fr;gap:6px}#guide .gc{display:flex;align-items:center;gap:6px;height:auto;min-height:48px;margin:0;padding:4px 8px;white-space:normal;text-align:left;border-radius:12px;font-size:.8rem}
#guide .gc img{width:32px;height:32px;flex:none}#guide input[type=search]{width:100%;box-sizing:border-box}
#guide .gmap{border:1px solid #d8ae45;border-radius:12px;overflow:auto;max-height:50vh;margin:8px 0}#guide svg{display:block;width:100%;height:auto}
#guide label.step{display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-bottom:1px solid #c9a35a33}
#guide .step input[type=checkbox]{flex:0 0 22px!important;width:22px!important;min-width:0!important;max-width:22px!important;height:22px!important;min-height:0!important;margin:2px 0 0!important;padding:0!important;border:0;box-shadow:none;background:none}#guide .step span{flex:1;min-width:0}
#guide .note{margin:6px 0;padding:8px;border:1px solid #c9a35a55;border-radius:12px}
#tools .box{overflow:visible!important}
</style>`);
document.body.insertAdjacentHTML('beforeend','<dialog id="guide" aria-label="Guide"><div class="card"><form method="dialog"><button>Close</button></form><h2>Guide</h2><p><small>Sword and its DLCs. Item icons sit on the area, not the exact spot.</small></p><div class="row" id="gtabs"><button type="button" data-t="items" class="on">Items</button><button type="button" data-t="walk">Walkthrough</button></div><div id="gbody"></div></div></dialog>');
const body=$('gbody'),pic=n=>`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${n}.png`;
let tab='items',pocket='pokeballs',ask=0;
const items=async()=>{const t=++ask;body.innerHTML=`<div class="row">${POCKETS.map(([k,n])=>`<button type="button" data-p="${k}" class="${k===pocket?'on':''}">${n}</button>`).join('')}</div><input type="search" id="gfind" placeholder="Find an item" aria-label="Find an item"><div class="cards">Loading…</div>`;
 try{const p=await get('item-pocket/'+pocket),cats=await Promise.all(p.categories.map(c=>get(c.url)));if(t!==ask)return;
 body.querySelector('.cards').innerHTML=cats.flatMap(c=>c.items).map(i=>`<button type="button" class="gc" data-k="${i.name}"><img alt="" loading="lazy" crossorigin="anonymous" src="${pic(i.name)}" onerror="this.style.visibility='hidden'"><span>${cap(i.name)}</span></button>`).join('')}catch(e){if(t===ask)body.querySelector('.cards').textContent='Connect to the internet to load the items.'}};
const maps=(lines,slug)=>Object.entries(IMG).map(([region,[file,w,h,iw,ih,at]])=>{const hits=Object.keys(at).filter(a=>lines.some(l=>new RegExp(a.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![\\w]| \\d)').test(l)));if(!hits.length)return'';const u=w/100;
 return `<p><b>${region}</b>: ${hits.join(', ')}</p><div class="gmap"><svg viewBox="0 0 ${w} ${h}"><image href="maps/${file}" width="${iw}" height="${ih}"/>${hits.map(a=>{const[x,y]=at[a];return `<g><circle cx="${x}" cy="${y}" r="${4*u}" fill="#0b0b0d" stroke="#ffd45c" stroke-width="${u/2}"/><image href="${pic(slug)}" x="${x-3*u}" y="${y-3*u}" width="${6*u}" height="${6*u}"/><title>${a}</title></g>`}).join('')}</svg></div>`}).join('');
const item=async slug=>{const t=++ask;body.innerHTML='<button type="button" data-back="1">← All items</button><h3></h3><div id="gitem">Loading…</div>';body.querySelector('h3').textContent=cap(slug);
 try{const d=await get('item/'+slug),name=d.names.find(n=>n.language.name==='en')?.name||cap(slug),effect=d.effect_entries.find(e=>e.language.name==='en')?.short_effect||'';
 const lines=(await window.acquire(name)).filter(l=>/^(Sword|SwSh)/.test(l));if(t!==ask)return;body.querySelector('h3').textContent=name;
 $('gitem').innerHTML=`<p>${effect}</p>`+(lines.length?maps(lines,slug)+lines.map(l=>`<div class="note"></div>`).join(''):'<p>Bulbapedia lists no Sword location for this item.</p>');
 $('gitem').querySelectorAll('.note').forEach((n,i)=>n.textContent=lines[i])}catch(e){if(t===ask)$('gitem').textContent='Couldn’t load. Check your connection.'}};
const walk=()=>{ask++;body.innerHTML=Object.entries(WALK).map(([r,steps])=>`<h3>${r}</h3>`+steps.map((s,i)=>`<label class="step"><input type="checkbox" data-i="${r}${i}"${done[r+i]?' checked':''}><span>${s}</span></label>`).join('')).join('')};
const open=()=>{$('gtabs').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.t===tab));tab==='walk'?walk():items()};
$('gtabs').onclick=e=>{const b=e.target.closest('button');if(b){tab=b.dataset.t;open()}};
body.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.p){pocket=b.dataset.p;items()}else if(b.dataset.k)item(b.dataset.k);else if(b.dataset.back)items()});
body.addEventListener('input',e=>{if(e.target.id!=='gfind')return;const q=e.target.value.toLowerCase();body.querySelectorAll('.gc').forEach(c=>c.style.display=c.textContent.toLowerCase().includes(q)?'':'none')});
body.addEventListener('change',e=>{const i=e.target.dataset.i;if(!i)return;e.target.checked?done[i]=1:delete done[i];keep('walk',done)});
const btn=document.createElement('button');btn.type='button';btn.id='guidebtn';btn.textContent='Guide';btn.onclick=()=>{tab='items';open();$('guide').showModal()};
$('more').prepend(btn);
})();

(()=>{document.head.insertAdjacentHTML('beforeend',`<style>
#cmp .pick.on{box-shadow:0 0 14px #ffcc44;border-color:#ffd45c!important}
#cmp #plist>div{max-height:34vh;overflow-y:auto;margin-top:6px}
#cmp .bar{height:7px;border-radius:4px;background:#2a2a2e;overflow:hidden}#cmp .bar i{display:block;height:100%;background:#ffd45c}
#cmp .total{text-align:center;font-weight:800;color:#ffe9a3}
</style>`);})();
document.head.insertAdjacentHTML('beforeend','<style>header .v4bar #menubtn{order:-1!important}</style>');
document.head.insertAdjacentHTML('beforeend','<style>#more button{display:flex;align-items:center;justify-content:center;gap:6px;margin:0;padding:0 8px;overflow:hidden}#more svg{width:17px;height:17px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linejoin:round}header .v4bar #menubtn{grid-area:auto!important;order:-1!important;position:static!important;margin:0!important;height:34px!important;align-self:center}</style>');
