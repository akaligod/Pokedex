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

document.body.insertAdjacentHTML('beforeend',`<dialog id="tools" aria-label="Tools"><div class="card"><form method="dialog"><button>Close</button></form>
<h2>What can I catch here?</h2><div class="box"><select id="here"></select><p id="hereout"></p></div>
<h2>Counter finder</h2><div class="box"><input id="foe" placeholder="Opponent name"> <button type="button" id="find">Find</button><p id="foeout"></p></div>
<h2>Catch chance</h2><div class="box"><input id="cmon" placeholder="Pokémon name"><label> HP left % <input id="chp" type="number" min="1" max="100" value="100"></label>
<select id="ball"><option value="1">Poké Ball</option><option value="1.5">Great Ball</option><option value="2">Ultra Ball</option><option value="3">Dusk Ball (night or cave)</option><option value="5">Quick Ball (first turn)</option></select>
<select id="stat"><option value="1">No status</option><option value="1.5">Paralysis, poison or burn</option><option value="2.5">Sleep or freeze</option></select> <button type="button" id="calc">Calculate</button><p id="cout"></p></div></div></dialog>`);
$('notesbtn').insertAdjacentHTML('afterend','<button type="button" id="toolsbtn">Tools</button>');
const slug=id=>$(id).value.toLowerCase().trim().replace(/ /g,'-'),names=a=>a.map(cap).join(', ');
const mine=()=>Object.keys(caught).filter(k=>k.startsWith($('game').value+':')).map(k=>k.split(':')[1]);
const seen=()=>Object.entries(load('areas',{})).filter(([k])=>k.startsWith($('game').value+':'));
const here=()=>{const a=$('here').value,all=seen().filter(([,l])=>l.includes(a)).map(([k])=>k.split(':')[1]),left=all.filter(n=>!caught[ck(n)]);
$('hereout').textContent=a?`${all.length-left.length} of ${all.length} caught. ${left.length?'Still to catch: '+names(left.sort()):'Area complete!'}`:''};
$('here').onchange=here;
$('toolsbtn').onclick=()=>{$('here').innerHTML='<option value="">Choose an area</option>'+[...new Set(seen().flatMap(x=>x[1]))].sort().map(a=>`<option>${a}</option>`).join('');$('hereout').textContent='';$('tools').showModal()};

const mon=async n=>{const s=await get('pokemon-species/'+n);return{s,p:await get('pokemon/'+s.varieties.find(v=>v.is_default).pokemon.name)}};
const types=p=>p.types.map(t=>t.type.name);
$('find').onclick=async()=>{const out=$('foeout');out.textContent='Loading…';try{const foe=types((await mon(slug('foe'))).p);
const got=(await Promise.allSettled(mine().map(async n=>{const t=types((await mon(n)).p);return{n,hit:Math.max(...t.map(a=>mult(a,foe))),take:Math.max(...foe.map(a=>mult(a,t)))}}))).filter(r=>r.status==='fulfilled').map(r=>r.value);
got.sort((a,b)=>b.hit-a.hit||a.take-b.take);
out.textContent=got.length?got.slice(0,6).map(x=>`${cap(x.n)} (deals ×${x.hit}, takes ×${x.take})`).join('; '):'Mark some Pokémon as caught first.'}catch(e){out.textContent='Couldn’t load. Check the name and your connection.'}};

$('calc').onclick=async()=>{const out=$('cout');try{const{s}=await mon(slug('cmon')),hp=Math.min(100,Math.max(1,+$('chp').value||100))/100;
const a=(3-2*hp)/3*s.capture_rate*$('ball').value*$('stat').value,p=a>=255?1:Math.pow(a/255,.75);
out.textContent=`About ${Math.round(p*1000)/10}% per throw (estimate without level or badge effects).`}catch(e){out.textContent='Couldn’t load. Check the name and your connection.'}};
})();

(()=>{
const bar=document.querySelector('header .v4bar'),fl=$('filters');
bar.append($('teambtn'),$('cmpbtn'));
fl.prepend($('game'),$('dex'));fl.append($('resetbtn'));
document.head.insertAdjacentHTML('beforeend','<style>#filters label,#filters #resetbtn{grid-column:1/-1}#filters #resetbtn{height:34px;border-radius:12px}#slots p{margin:8px 0}#slots small{display:block}</style>');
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
