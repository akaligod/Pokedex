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
fl.prepend($('game'),$('dex'));fl.append($('resetbtn'));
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
