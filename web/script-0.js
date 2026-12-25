


function rotate(step){angle=(angle+step+360)%360;draw()}
function stepList(id,n){
 const all=[...get(id).querySelectorAll('button')];const i=all.findIndex(b=>b.getAttribute('aria-pressed')==='true');
 all[(all.length+i+n)%all.length]?.click();
}
window.addEventListener('keydown',e=>{
 if(get('pesDialog').open){if(e.key==='Enter'){e.preventDefault();get('pesDialog').close();}return;}
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='q'||e.key==='Q')rotate(-30);
 else if(e.key==='e'||e.key==='E')rotate(30);
 else if(e.key==='ArrowUp')chooseField(field-1);
 else if(e.key==='ArrowDown')chooseField(field+1);
 else if(e.key==='ArrowLeft')changeField(-1);
 else if(e.key==='ArrowRight')changeField(1);
 else if(e.key==='Escape'&&!get('refPane').hidden)get('compare').click();
 else return;
 e.preventDefault();
});
if(navigator.getGamepads){
 const prior=new Map();
 function controls(){
  for(const pad of navigator.getGamepads()){
   if(!pad||pad.mapping!=='standard')continue;
   const b=pad.buttons.map(x=>x.pressed),prev=prior.get(pad.index)||b,hit=i=>b[i]&&!prev[i];
   if(get('pesDialog').open){if(hit(0)||hit(1))get('pesDialog').close();prior.set(pad.index,b);continue;}
   if(hit(4))rotate(-30);if(hit(5))rotate(30);
   if(hit(12))chooseField(field-1);if(hit(13))chooseField(field+1);
   if(hit(14))changeField(-1);if(hit(15))changeField(1);
   if(hit(3))get('compare').click();if(hit(1)&&!get('refPane').hidden)get('compare').click();
   if(!batchMode&&hit(0)&&!get('play').disabled)get('play').click();
   if(hit(2)){const target=get(batchMode?'batchApply':'apply');if(!target.disabled)target.click();}
   prior.set(pad.index,b);
  }
  requestAnimationFrame(controls);
 }
 window.addEventListener('gamepadconnected',()=>{if(!window.padOn){window.padOn=true;requestAnimationFrame(controls)}});
}


let field=0;
function chooseField(i){
 const count=batchMode?6:5;field=(i+count)%count;
 for(const row of document.querySelectorAll('.editor-row')){
  const selected=Number(row.dataset.field)===field;
  row.classList.toggle('active',selected);
 }
}
function changeField(n){
 if(field===0){if(busy)return;const keys=Object.keys(clubData);setClub(keys[(keys.indexOf(club)+n+keys.length)%keys.length]);}
 else if(field===1)stepList('years',n);
 else if(field===2)stepList('slots',n);
 else if(field===3)get('compare').click();
 else if(field===4)setBatchMode(!batchMode);
 else if(field===5)markCurrent();
}
function syncEditor(){
 const suffix=year==='original'&&!state.slots.original?.length?' · sem backup':state.local_typography?.includes(year)?' · adaptado':isSeason(year)&&!state.installable?.includes(year)?' · prévia':'';
 get('clubValue').textContent=club==='brasil'?'Brasil · Seleções':clubData[club].name;get('clubValue').title=seasonList().filter(y=>isSeason(y)&&['pa','pb'].every(s=>state.slots[y]?.includes(s))).length+' temporadas com titular e reserva';
 const badge=get('teamCrest');if(badge.dataset.club!==club){badge.dataset.club=club;badge.src=crestData[club];badge.parentElement.style.setProperty('--pes-crest','url("'+crestData[club]+'")');badge.alt='Escudo de '+clubData[club].name;}
 get('yearValue').textContent=tag(year)+suffix;
 const keeperYear=keeperFallbacks[[club,year,slot].join('/')];
 get('slotValue').textContent=kits[slot]+(keeperYear?' · '+tag(keeperYear):state.slots[year]?.includes(slot)?'':' · indisponível');
 get('slotValue').title=keeperYear?'Goleiro de outra temporada deste clube: '+tag(keeperYear):'';
 get('compareValue').textContent=get('refPane').hidden?'Desligada':'Ligada';
}
for(const row of document.querySelectorAll('.editor-row')){
 row.addEventListener('click',e=>{
  chooseField(Number(row.dataset.field));
  let step=e.target.closest('[data-step]');if(step)changeField(Number(step.dataset.step));
 });
 for(const btn of row.querySelectorAll('button'))btn.onfocus=()=>chooseField(Number(row.dataset.field));
}
const key='OFFLINE_TOKEN' , offline=location.protocol==='file:';
const clubData={"stoke":{"name":"Stoke City","aliases":["Stoke","Stoke City","Stoke City FC"],"accent":"#d44358","folder":"Stoke","default":"2014-15"},"udinese":{"name":"Udinese","aliases":["Udinese","Udinese Calcio"],"accent":"#c6ac75"},"schalke":{"name":"Schalke 04","aliases":["Schalke","Schalke 04","FC Schalke 04","FC Schalke","FC Gelsenkirchen-Schalke 04"],"accent":"#4799ee"},"roma":{"name":"Roma","aliases":["Roma","AS Roma","A.S. Roma"],"accent":"#d94e4b"},"lyon":{"name":"Lyon","aliases":["Lyon","Olympique Lyon","Olympique Lyonnais","OL Lyonnais"],"accent":"#719eff"},"santos":{"name":"Santos","aliases":["Santos","Santos FC","Santos F.C."],"accent":"#d1e0ee"},"vitoria":{"name":"Vitória","aliases":["Vitória","Vitoria","EC Vitória","E.C. Vitória","Esporte Clube Vitória","Vitoria BA","Vitória BA","Vitória (BA)"],"accent":"#e84d4e"},"lazio":{"name":"Lazio","aliases":["Lazio","SS Lazio","S.S. Lazio"],"accent":"#91d1f5"},"koln":{"name":"Colônia","aliases":["Colonia","1. FC Köln","FC Köln","1 FC Koln","Köln","Koln","FC Cologne","1. FC Cologne","FC Koeln","1. FC Koeln"],"accent":"#ce1e33"},"sport":{"name":"Sport Recife","aliases":["Sport Club do Recife","Sport Recife","Sport Club Recife","Sport no Criciuma"],"accent":"#c92a35"},"mainz":{"name":"Mainz 05","aliases":["Mainz","Mainz 05","FSV Mainz 05","1. FSV Mainz 05","1. FSV Mainz"],"accent":"#c11c34","league":"Bundesliga","default":"2013-14"},"athletic":{"name":"Athletic Bilbao","aliases":["Athletic","Athletic Club","Athletic Bilbao","Athletic Club de Bilbao","Athletic Club Bilbao","Bilbao"],"accent":"#cf1735","league":"La Liga","default":"2013-14"},"brasil":{"name":"Brasil","aliases":["Brazil","Brasil"],"accent":"#edc248","league":"Seleções","default":"2011","team_id":45}};
const crestData=@@LOCAL_crestData@@;
const kitExtras=@@LOCAL_kitExtras@@;
const bundledInstallable={"stoke":["2011-12","2013-14","2014-15","2018-19","2021-22","2022-23","2023-24","2025-26"],"sport":["1987","1997","2010-11","2012-13","2017-18","2020-21"],"schalke":["2009-10","2010-11","2012-13","2013-14","2023-24","2024-25"],"lyon":["2001-02","2013-14","2018-19","2020-21","2023-24","2026-27"],"santos":["1962","1996","1997","2001","2004","2010","2011","2018-19"],"vitoria":["1993","1997","1999","2001","2010","2018-19"],"lazio":["2009-10","2010-11","2011-12","2012-13","2013-14","2023-24"],"roma":["2018-19","2020-21","2022-23","2023-24","2024-25","2025-26"],"udinese":["2012-13","2022-23","2023-24","2024-25","2025-26","2026-27"],"koln":["1994-95","2003-04","2004-05","2019-20","2022-23","2024-25"],"mainz":["2013-14","2018-19","2020-21"],"athletic":["2013-14","2018-19"],"brasil":["2011","2012","2013","2021","fantasia-onca-dourada","fantasia-pioneiros-1919","fantasia-mata-atlantica","fantasia-canarinho-em-movimento","fantasia-aurora-tropical","fantasia-vinho-e-ouro","fantasia-selecao-anos-90","fantasia-faixa-do-atlantico","fantasia-comunidade-01","fantasia-comunidade-02","fantasia-comunidade-03","fantasia-comunidade-04","fantasia-comunidade-05","fantasia-comunidade-06","fantasia-comunidade-07","fantasia-comunidade-08","fantasia-comunidade-09","fantasia-comunidade-10"]};
const kits={pa:'Titular',pb:'Reserva',pc:'Terceiro',ga:'Goleiro 1',gb:'Goleiro 2'};
const get=id=>document.getElementById(id);
const demo={slots:{"original":[],"atual":[],"2014-15":["pa","pb","ga","gb"],"2021-22":["pa","pb","ga","gb"],"2023-24":["pa","pb","pc","ga","gb"],"2025-26":["pa","pb","pc","ga","gb"]},ready:false,play:false};
Object.assign(demo.slots,{"2018-19":["ga","pa","pb"],"2022-23":["ga","pa","pb","pc"],"2013-14":["pa","pb","ga"],"2011-12":["pa","pb","ga"]});
const keeperFallbacks={"santos/2001/ga":"2004","udinese/2022-23/ga":"2023-24","koln/1994-95/ga":"2004-05","koln/2003-04/ga":"2004-05"};
for(const [y,variants] of Object.entries({})){
 for(const k of variants){const ss=demo.slots[y]??=[];if(!ss.includes(k))ss.push(k);}
}
const blankState=()=>({slots:{original:[],atual:[]},ready:false,play:false});
if(!Object.keys(kitExtras).length) {demo.slots={original:[],atual:[]};}
const allState={stoke:demo};for(const id of Object.keys(clubData))if(id!=='stoke')allState[id]=blankState();
for(const file of Object.keys(kitExtras)){const [,id,y,q]=file.split('/');(allState[id].slots[y]??=[]).push(q);}
for(const [id,entry] of Object.entries(allState))entry.installable=Object.keys(kitExtras).length?(bundledInstallable[id]||[]):[];
let club='stoke',state=demo,year='2014-15',slot='pa',angle=9,busy=false,pairs=[null,null],version=0;
const brazilNames={"2011":"2011 · Copa América","2012":"2012 · Nike","2013":"2013 · Copa das Confederações","2021":"2021 · Copa América","fantasia-onca-dourada":"Onça Dourada · Fantasia","fantasia-pioneiros-1919":"Pioneiros 1919 · Fantasia","fantasia-mata-atlantica":"Mata Atlântica · Fantasia","fantasia-canarinho-em-movimento":"Canarinho em Movimento · Fantasia","fantasia-aurora-tropical":"Aurora Tropical · Fantasia","fantasia-vinho-e-ouro":"Vinho & Ouro · Fantasia","fantasia-selecao-anos-90":"Fita 90 · Fantasia","fantasia-faixa-do-atlantico":"Faixa do Atlântico · Fantasia","fantasia-comunidade-01":"Umbro Diagonal · Comunidade","fantasia-comunidade-02":"Umbro Branco · Comunidade","fantasia-comunidade-03":"Dourado & Marinho · Comunidade","fantasia-comunidade-04":"Dourado & Branco · Comunidade","fantasia-comunidade-05":"Dourado & Verde · Comunidade","fantasia-comunidade-06":"T8S Canarinho · Comunidade","fantasia-comunidade-07":"Brasil Futsal · Comunidade","fantasia-comunidade-08":"Blackout · Comunidade","fantasia-comunidade-09":"Esmeralda · Comunidade","fantasia-comunidade-10":"Treino Retrô · Comunidade"};
const isSeason=y=>/^\d{4}(?:-\d{2})?$/.test(y)||/^fantasia-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(y);
const seasonList=()=>['original',...(state.slots.atual?.length?['atual']:[]),...Object.keys(state.slots).filter(isSeason).sort()];
const tag=y=>y==='original'?'Original do patch':y==='atual'?'Instalação atual':((club==='brasil'||y.startsWith('fantasia-'))&&brazilNames[y])|| (isSeason(y)?y.replace('-','/'):y);
function setClub(id){
 if(busy||!clubData[id]||id===club)return;
 club=id;state=allState[id];year=state.slots.original?.length?'original':state.slots.atual?.length?'atual':clubData[id].default||seasonList().find(isSeason)||'original';slot='pa';pairs=[null,null];draw();loadView();
}
const paths=(y,s)=>offline?('kits/'+club+'/'+y+'/'+s+'/kit.png'):'/kit/'+club+'/'+y+'/'+s;
const base=()=>state.slots.atual?.length?'atual':seasonList().find(isSeason)||'original';
const numberSprites=@@LOCAL_numberSprites@@;

function pngImage(src){
 if(!src)return Promise.resolve(null);
 return new Promise(done=>{const i=new Image();i.onload=()=>done(i);i.onerror=()=>done(null);i.src=src;});
}
async function renderNumberPreview(art,asset,fullAtlas){
 if(!art||!asset)return art;
 const out=document.createElement('canvas');out.width=art.naturalWidth;out.height=art.naturalHeight;
 const c=out.getContext('2d');
 c.drawImage(art,0,0);
 const w=out.width,h=out.height;
 // Preview only; the installer always copies the separate native numbers.png.
 // Back UV is the shirt panel centered at u=0.483, v=0.243.
 c.drawImage(asset,0,0,128,128,w*.437,h*.156,w*.091,h*.182);
 Object.defineProperty(out,'naturalWidth',{value:w});Object.defineProperty(out,'naturalHeight',{value:h});
 out.dataset.number='10';
 return out;
}
function getImage(y,s) {
 if(!state.slots[y]?.includes(s))return Promise.resolve(null);
 let url=paths(y,s);
 if(!images.has(url)){
  const bundled=numberSprites[[club,y,s].join('/')];
  const local=!offline&&!bundled&&(['atual','original'].includes(y)||(state.local_typography||[]).includes(y));
  const source=offline?(embedded[url]||kitExtras[url]):url;
  images.set(url,Promise.all([pngImage(source),pngImage(bundled||(local?url.replace('/kit/','/number-kit/'):null))]).then(([art,num])=>{
    if(!num)return art;
    if(local){
      const strip=document.createElement('canvas');strip.width=strip.height=128;
      const c=strip.getContext('2d');c.drawImage(num,64,0,64,128,0,0,64,128);c.drawImage(num,0,0,64,128,64,0,64,128);num=strip;
    }
    return renderNumberPreview(art,num);
  }));
 }
 return images.get(url);
}
const images=new Map();const embedded=@@LOCAL_embedded@@;
function buttons(){
 get('years').replaceChildren(...seasonList().map((y,i)=>{const name=tag(y),desc='';
 let b=document.createElement('button');b.setAttribute('aria-pressed',y===year);let d=document.createElement('span'),n=document.createElement('i'),title=document.createElement('b'),sub=document.createElement('small');
 n.textContent=String(i+1).padStart(2,'0');title.textContent=name;sub.textContent=y==='original'&&!state.slots.original?.length?'Backup não encontrado':desc;
 d.append(title,sub);b.append(n,d);b.onclick=()=>{year=y;loadView()};return b;
 }));
 get('slots').replaceChildren(...Object.entries(kits).map(([s,title])=>{
 let b=document.createElement('button');b.className='slotbtn'+(state.slots[year]?.includes(s)?'':' missing');b.textContent=title;b.setAttribute('aria-pressed',slot===s);b.onclick=()=>{slot=s;loadView()};return b;
 }));
 const complete=year!=='atual'&&(state.installable?.includes(year)??(!offline&&['pa','pb'].every(s=>state.slots[year]?.includes(s))));
 updateBatch();
 get('apply').disabled=busy||!state.ready||!complete;get('play').disabled=busy||!state.play||!complete;
}
async function loadView(){
 let run=++version;buttons();syncEditor();
 const ref=base();get('old').textContent=ref==='atual'?'Atual':'Referência';
 get('new').textContent=get('refPane').hidden?'':'Seleção';
 const loaded=await Promise.all([getImage(ref,slot),getImage(year,slot)]);
 if(run!==version)return;
 pairs=loaded;pairCollars=[collarFor(ref,slot),collarFor(year,slot)];
 get('emptyL').hidden=!!pairs[0];get('emptyR').hidden=!!pairs[1];
 get('emptyR').textContent=!seasonList().some(isSeason)&&!state.slots.atual?.length?'Ainda não há temporada verificada para este clube.':year==='original'?'O original precisa do backup local do patch.':'Este conjunto não tem '+kits[slot].toLowerCase()+'.';
 draw();
}
function draw(){
 get('turn').value=Math.round((angle%360+360)%360);
 for(const [i,id] of ['left','right'].entries())if(get(id).clientWidth)render(get(id),pairs[i],angle*Math.PI/180,pairCollars[i]);if(glUnavailable){get('emptyR').hidden=false;get('emptyR').textContent='Prévia 3D indisponível: ative o WebGL no navegador.';}
}
const model=@@LOCAL_model@@;
const cache=new WeakMap();
const rigIdle=@@LOCAL_rigIdle@@;
const collars=@@LOCAL_collars@@;
const collarSets={"2014-15":{"pa":"warrior","pb":"folded","ga":"low","gb":"low"},"2021-22":{"pa":"crew","pb":"crew","ga":"notch","gb":"notch"},"2023-24":{"pa":"warrior","pb":"crew","pc":"crew","ga":"crew","gb":"crew"},"2025-26":{"pa":"raised","pb":"crew","pc":"raised","ga":"low","gb":"low"}};
const collarFor=(y,s)=>(club==='stoke'?collarSets[y==='atual'?state.matched:y]?.[s]:undefined)||'crew';
let pairCollars=['warrior','warrior'];
const previewFaces=@@LOCAL_previewFaces@@;
const clubFace={stoke:'piazon',roma:'kaka',lazio:'kaka',udinese:'kaka',mainz:'choupo',schalke:'choupo',koln:'choupo',lyon:'grenier',athletic:'aduriz'};
const bodyIndices=[];
for(let i=0;i<model[1].length;i+=3){
 const tri=model[1].slice(i,i+3);
 if(tri.every(idx=>![3,4,5].includes(model[0][idx*9+8])))bodyIndices.push(...tri);
}
for(const f of Object.values(previewFaces)){
 f.images=f.urls.map(src=>{const img=new Image();img.onload=()=>draw();img.src=src;return img;});
}
const headLook = new Image(), hairLook = new Image(), bootLook = new Image();
bootLook.onload=()=>draw();
bootLook.src="@@LOCAL_URI_9@@";
headLook.onload=hairLook.onload=()=>draw();
headLook.src="@@LOCAL_URI_10@@";
hairLook.src="@@LOCAL_URI_11@@";

let glUnavailable=false;
let idlePhase=0,idlePrev=0;
const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
function animateIdle(t){
 if(t-idlePrev>41&&!document.hidden&&!reduceMotion.matches&&!get('pesDialog').open&&(pairs[0]||pairs[1])){idlePrev=t;idlePhase=(t*.00155)%(4*Math.PI);draw();}
 window.requestAnimationFrame(animateIdle);
}
window.requestAnimationFrame(animateIdle);
function build(canvas){
 const g=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:true});
 if(!g){glUnavailable=true;return null;}
 function shader(t,s){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(h));return h;}
 const p=g.createProgram();
 const vs='attribute vec3 pos;attribute vec3 normal;attribute vec3 idleDelta;attribute vec2 uv;attribute float kind;uniform float angle;uniform float aspect;uniform float phase;uniform mediump int mode;varying vec3 vshadow;varying vec2 vuv;varying vec3 vnorm;varying float vkind;void main(){float a=angle;float c=cos(a);float s=sin(a);vec3 pp=pos;float weight=smoothstep(.11,1.44,pp.y);float chest=smoothstep(.90,1.49,pp.y);float breath=sin(phase);float sway=sin(phase*.5);pp+=idleDelta*(.5-.5*cos(phase));pp.x+=weight*.004*sway;pp.y+=chest*.003*breath;pp.z+=chest*.003*breath;vec3 q=vec3(pp.x*c+pp.z*s,pp.y-0.89,-pp.x*s+pp.z*c);vec3 n=vec3(normal.x*c+normal.z*s,normal.y,-normal.x*s+normal.z*c);float sc=1.02/(1.0-q.z*.25);gl_Position=vec4(q.x*sc/aspect,q.y*sc-q.z*.14,-q.z*.8,1.0);vec3 key=normalize(vec3(-0.64,0.64,0.50));vec3 h=normalize(cross(vec3(0.,1.,0.),key));vec3 up=cross(key,h);vshadow=vec3(dot(q,h)/1.40+0.5,dot(q,up)/1.72+0.5,clamp(0.5-dot(q,key)/1.85,0.0,0.996));if(mode==1)gl_Position=vec4(vshadow.xy*2.-1.,vshadow.z*2.-1.,1.);vuv=uv;vnorm=n;vkind=kind;}';
 const fs='precision mediump float;uniform sampler2D tex;uniform sampler2D faceTex;uniform sampler2D hairTex;uniform sampler2D shadowTex;uniform sampler2D bootTex;uniform mediump int mode;varying vec3 vshadow;varying vec2 vuv;varying vec3 vnorm;varying float vkind;float dep(vec2 p){vec2 v=texture2D(shadowTex,p).rg;return v.r+v.g/255.;}void main(){if(mode==1){if(vkind>3.5&&vkind<4.5&&texture2D(hairTex,vuv).a<0.42)discard;float d=vshadow.z*255.;gl_FragColor=vec4(floor(d)/255.,fract(d),0.,1.);return;}vec3 n=normalize(vnorm);vec3 key=normalize(vec3(-0.64,0.64,0.50));float ndl=max(0.0,dot(n,key));float vis=1.0;if(mode==2){float occ=0.;float d=vshadow.z-(0.0025+0.003*(1.-ndl));for(int sx=-1;sx<=1;sx++){for(int sy=-1;sy<=1;sy++){occ+=step(dep(vshadow.xy+vec2(float(sx),float(sy))*0.0026),d);}}vis=1.-0.89*(occ/9.);}ndl*=vis;float fill=max(0.0,dot(n,normalize(vec3(0.78,0.22,0.58))));float edge=max(0.0,dot(n,normalize(vec3(0.56,0.38,-0.74))));float light=0.325+0.74*ndl+0.135*fill+0.157*edge;vec3 albedo; if(vkind<0.5){albedo=texture2D(tex,vuv).rgb;}else if(vkind<1.5){albedo=vec3(0.62,0.474,0.385);}else if(vkind<2.5){albedo=texture2D(bootTex,vuv).rgb;}else if(vkind<3.5){albedo=texture2D(faceTex,vuv).rgb;}else if(vkind<4.5){vec4 h=texture2D(hairTex,vuv);if(h.a<0.42)discard;albedo=h.rgb;}else if(vkind>5.5){vec3 skin=texture2D(faceTex,clamp(vuv,0.,1.)).rgb;albedo=mix(vec3(.62,.474,.385),skin,.86);}else if(vkind>5.1){vec2 e=vuv*vec2(1.02,.62);float d=length(e);vec3 sclera=mix(vec3(.56,.53,.49),vec3(.34,.30,.27),smoothstep(.38,1.03,d));sclera*=1.-.25*smoothstep(.10,.85,vuv.y);vec3 iris=mix(vec3(.139,.098,.069),vec3(.048,.037,.031),smoothstep(.26,.45,d));iris=mix(vec3(.018,.015,.014),iris,smoothstep(.19,.25,d));albedo=mix(iris,sclera,smoothstep(.38,.46,d));albedo+=vec3(.077,.072,.064)*(1.-smoothstep(.014,.055,length(e-vec2(-.11,.14))));}else{vec2 eye=vuv*vec2(.91,.83);float d=length(eye);vec3 white=mix(vec3(.44,.40,.37),vec3(.68,.64,.59),1.-smoothstep(.39,.92,d));white*=1.-.27*smoothstep(.03,.57,vuv.y);vec3 iris=mix(vec3(.16,.106,.071),vec3(.071,.050,.038),smoothstep(.28,.49,d));iris=mix(vec3(.023,.019,.018),iris,smoothstep(.20,.28,d));albedo=mix(iris,white,smoothstep(.43,.54,d));float glint=1.-smoothstep(.025,.075,length(eye-vec2(-.09,.13)));albedo+=vec3(.10,.087,.072)*glint;}float peak=max(max(albedo.r,albedo.g),albedo.b)*light;float rolloff=0.92+0.07*(1.0-exp(-max(0.0,peak-0.92)/0.07));if((vkind>0.5&&vkind<1.5)||(vkind>2.5&&vkind<3.5)||vkind>5.5){light=0.38+0.59*ndl+0.135*fill+0.133*edge;peak=max(max(albedo.r,albedo.g),albedo.b)*light;rolloff=0.92+0.07*(1.0-exp(-max(0.0,peak-0.92)/0.07));}vec3 lit=albedo*light*min(1.0,rolloff/max(0.001,peak));if(vkind<0.5){float sheen=pow(max(0.0,dot(n,normalize(key+vec3(0.0,0.0,1.0)))),17.0);lit+=0.065*sheen*vis*lit*(1.0-lit);}gl_FragColor=vec4(lit,1.0);}';
 g.attachShader(p,shader(g.VERTEX_SHADER,vs));g.attachShader(p,shader(g.FRAGMENT_SHADER,fs));g.linkProgram(p);
 if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));
 g.useProgram(p);
 const v=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,v);g.bufferData(g.ARRAY_BUFFER,new Float32Array(model[0]),g.STATIC_DRAW);
 const i=g.createBuffer();g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,i);g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(model[1]),g.STATIC_DRAW);
 for(const [name,n,offset] of [['pos',3,0],['normal',3,3],['uv',2,6],['kind',1,8]]){const loc=g.getAttribLocation(p,name);g.enableVertexAttribArray(loc);g.vertexAttribPointer(loc,n,g.FLOAT,false,36,offset*4);}
 g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);g.clearColor(0,0,0,0);
 function texture(n,uniform,fallback){
  const t=g.createTexture();g.activeTexture(g.TEXTURE0+n);g.bindTexture(g.TEXTURE_2D,t);
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);
  g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(fallback));
  g.uniform1i(g.getUniformLocation(p,uniform),n);return t;
 }
 const tex=texture(0,'tex',[180,180,180,255]),ft=texture(1,'faceTex',[169,129,106,255]),ht=texture(2,'hairTex',[40,31,24,255]);
 const boots=texture(4,'bootTex',[56,60,65,255]);
 const blank=texture(3,'shadowTex',[255,255,255,255]);
 const shadow=g.createTexture();g.bindTexture(g.TEXTURE_2D,shadow);
 g.texImage2D(g.TEXTURE_2D,0,g.RGBA,768,768,0,g.RGBA,g.UNSIGNED_BYTE,null);
 for(const [parm,val] of [[g.TEXTURE_MIN_FILTER,g.NEAREST],[g.TEXTURE_MAG_FILTER,g.NEAREST],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,parm,val);
 const depth=g.createRenderbuffer();g.bindRenderbuffer(g.RENDERBUFFER,depth);g.renderbufferStorage(g.RENDERBUFFER,g.DEPTH_COMPONENT16,768,768);
 const buffer=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,buffer);
 g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,shadow,0);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,depth);
 const shadows=g.checkFramebufferStatus(g.FRAMEBUFFER)===g.FRAMEBUFFER_COMPLETE;
 g.bindFramebuffer(g.FRAMEBUFFER,null);g.bindTexture(g.TEXTURE_2D,blank);
 const rigBuffer=g.createBuffer(),rigLoc=g.getAttribLocation(p,'idleDelta');
 const rec={g,p,tex,ft,ht,v,i,rigBuffer,rigLoc,boots,bootReady:false,phase:g.getUniformLocation(p,'phase'),shadow,blank,buffer,shadows,mode:g.getUniformLocation(p,'mode'),selection:null,count:0,angle:g.getUniformLocation(p,'angle'),aspect:g.getUniformLocation(p,'aspect'),image:null,head:false,hair:false};cache.set(canvas,rec);return rec;
}
const isPOT=n=>n>0&&(n&(n-1))===0;
function render(canvas,img,angle,collar){
 if(!model[0].length||!model[1].length||!collars[collar]){
  canvas.classList.remove('has-player');
  const box=canvas.closest('.view').querySelector('.empty');if(box){box.hidden=false;box.textContent='Importe os dados 3D locais da sua cópia do seletor.';}
  return;
 }
 const rec=cache.get(canvas)||build(canvas);if(!rec)return;
 const {g,tex}=rec;
 if(!canvas.clientWidth||!canvas.clientHeight)return;
 const d=Math.min(Math.max(devicePixelRatio||1,1.6),2),w=Math.round(canvas.clientWidth*d),h=Math.round(canvas.clientHeight*d);
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
 g.viewport(0,0,w,h);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
 if(!img){canvas.classList.remove('has-player');return;}
 const who=clubFace[club]||'ganso', player=previewFaces[who];
 const selection=collar+'-'+who;
 const faceArt=player?player.images[0]:headLook;
 const hairArt=player?player.images[1]:hairLook;
 if(!faceArt.complete||!faceArt.naturalWidth||!hairArt.complete||!hairArt.naturalWidth)return;
 if(selection!==rec.selection){
  const [part,tri]=collars[collar];
  const size=(model[0].length+part.length)/9;
  const verts=player?model[0].concat(part,player.vertices):model[0].concat(part);
  const indices=player?bodyIndices.concat(tri,player.indices.map(i=>i+size)):model[1].concat(tri);
  g.bindBuffer(g.ARRAY_BUFFER,rec.v);g.bufferData(g.ARRAY_BUFFER,new Float32Array(verts),g.STATIC_DRAW);
  g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,rec.i);g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),g.STATIC_DRAW);
  g.bindBuffer(g.ARRAY_BUFFER,rec.rigBuffer);
  const dp=new Float32Array(rigIdle.length+part.length/3+(player?player.vertices.length/3:0));dp.set(rigIdle);
  g.bufferData(g.ARRAY_BUFFER,dp,g.STATIC_DRAW);
  g.enableVertexAttribArray(rec.rigLoc);g.vertexAttribPointer(rec.rigLoc,3,g.FLOAT,false,12,0);
  rec.count=indices.length;rec.selection=selection;rec.head=false;rec.hair=false;
 }
 if(!rec.head){g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,rec.ft);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,faceArt);if(isPOT(faceArt.naturalWidth)&&isPOT(faceArt.naturalHeight)){g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);}rec.head=true;}
 if(!rec.hair){g.activeTexture(g.TEXTURE2);g.bindTexture(g.TEXTURE_2D,rec.ht);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,hairArt);rec.hair=true;}
 if(!rec.bootReady&&bootLook.complete&&bootLook.naturalWidth){g.activeTexture(g.TEXTURE4);g.bindTexture(g.TEXTURE_2D,rec.boots);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,bootLook);rec.bootReady=true;}
 if(img!==rec.image){g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,tex);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,img);rec.image=img;}
 g.uniform1f(rec.phase,idlePhase);g.uniform1f(rec.angle,angle);g.uniform1f(rec.aspect,w/h);g.activeTexture(g.TEXTURE3);
 if(rec.shadows){
  g.bindTexture(g.TEXTURE_2D,rec.blank);g.bindFramebuffer(g.FRAMEBUFFER,rec.buffer);g.viewport(0,0,768,768);g.clearColor(1,1,1,1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
  g.uniform1i(rec.mode,1);g.drawElements(g.TRIANGLES,rec.count,g.UNSIGNED_SHORT,0);
  g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,w,h);g.clearColor(0,0,0,0);g.bindTexture(g.TEXTURE_2D,rec.shadow);
 }
 g.uniform1i(rec.mode,rec.shadows?2:0);g.drawElements(g.TRIANGLES,rec.count,g.UNSIGNED_SHORT,0);
 canvas.classList.add('has-player');
}
window.addEventListener('resize',draw);
get('compare').onclick=()=>{const ref=get('refPane');ref.hidden=!ref.hidden;
 get('compare').setAttribute('aria-pressed',String(!ref.hidden));get('viewArea').classList.toggle('dual',!ref.hidden);
 get('compareLabel').textContent=ref.hidden?'Comparar com o atual':'Fechar comparação';get('new').textContent=ref.hidden?'':'Seleção';syncEditor();draw();
};

get('turn').oninput=e=>{angle=+e.target.value;draw()};
get('front').onclick=()=>rotate(-30);get('back').onclick=()=>rotate(30);
for(const canvas of [get('left'),get('right')]){
 let mouseX=null, dragX=null, dragId=null;
 canvas.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')mouseX=e.clientX;});
 canvas.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')mouseX=null;});
 canvas.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse')return;
  dragX=e.clientX;dragId=e.pointerId;canvas.setPointerCapture(e.pointerId);
 });
 canvas.addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse'){
   if(mouseX!==null&&Math.abs(e.clientX-mouseX)>0)rotate((e.clientX-mouseX)*.89);
   mouseX=e.clientX;
  }else if(dragId===e.pointerId&&dragX!==null){
   if(e.clientX!==dragX)rotate(e.clientX-dragX);
   dragX=e.clientX;
  }
 });
 const end=e=>{if(dragId===e.pointerId){dragX=null;dragId=null;}};
 for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,end);
}
function gameMessage(title,message){
 const dialog=get('pesDialog');
 const panel=get('right').closest('.view').getBoundingClientRect();
 const vw=window.innerWidth,vh=window.innerHeight;
 const dx=Math.max(-vw*.23,Math.min(vw*.23,panel.left+panel.width/2-vw/2));
 const dy=Math.max(-vh*.16,Math.min(vh*.16,panel.top+panel.height/2-vh/2));
 dialog.style.setProperty('--pes-dialog-x',dx+'px');
 dialog.style.setProperty('--pes-dialog-y',dy+'px');
 dialog.setAttribute('aria-label',title);get('pesDialogTitle').textContent='['+clubData[club].name+']';get('pesDialogText').textContent=message;
 if(!dialog.open)dialog.showModal();
}
async function apply(play){
 busy=true;buttons();get('notice').textContent='Conferindo os arquivos…';
 try{
  const r=await fetch('/apply',{method:'POST',headers:{'Content-Type':'application/json','X-Local-Key':key},body:JSON.stringify({club,year,play})});
  const d=await r.json();if(!r.ok)throw Error(d.error||'Não foi possível aplicar o uniforme.');state=d.state;allState[club]=state;images.clear();gameMessage('Uniforme aplicado',play?'Uniforme aplicado. PES aberto.':'Uniforme aplicado com sucesso.');
 }catch(e){gameMessage('Não foi possível aplicar',e instanceof TypeError?'Sem conexão com o seletor. Abra pelo Seletor.exe e tente novamente.':e.message);}finally{get('notice').textContent='';busy=false;loadView();}
}
const pendingBatch=new Map();let batchMode=false;
function setBatchMode(enabled){
 if(busy)return;
 batchMode=enabled;
 if(!batchMode){pendingBatch.clear();if(field>4)chooseField(4);}
 updateBatch();
}
function markCurrent(){
 if(!batchMode||busy)return;
 if(pendingBatch.has(club)&&pendingBatch.get(club)===year)pendingBatch.delete(club);
 else if(state.installable?.includes(year)&&(offline||state.ready))pendingBatch.set(club,year);
 updateBatch();
}
function updateBatch(){
 const n=pendingBatch.size,picked=pendingBatch.get(club);
 const usable=state.installable?.includes(year)&&(offline||state.ready);
 get('batchModeValue').textContent=batchMode?'Em lote':'Um clube';
 get('batchPickValue').textContent=picked===year?'Marcado':usable?(picked?'Trocar por '+tag(year):'Não marcado'):(picked?'Marcado: '+tag(picked):'Indisponível');
 get('batchPickValue').closest('.editor-row').hidden=!batchMode;
 get('apply').hidden=get('play').hidden=batchMode;
 get('batchApply').hidden=!batchMode;
 get('batchActionLabel').textContent=n?'Aplicar selecionados ('+n+')':'Aplicar selecionados';
 get('batchApply').disabled=busy||offline||!n||[...pendingBatch].some(([id,y])=>!allState[id].ready||!allState[id].installable?.includes(y));
 const plan=get('batchPlan');plan.hidden=!batchMode||!n;
 plan.replaceChildren(...[...pendingBatch].map(([id,y])=>{
  const li=document.createElement('li'),name=document.createElement('span'),season=document.createElement('b');
  name.textContent=clubData[id].name;season.textContent=tag(y);li.append(name,season);return li;
 }));
}
async function applyBatch(){
 if(get('batchApply').disabled||busy)return;
 const entries=[...pendingBatch].map(([club,year])=>({club,year}));
 busy=true;buttons();get('notice').textContent='Conferindo o lote…';
 try{
  const r=await fetch('/apply-batch',{method:'POST',headers:{'Content-Type':'application/json','X-Local-Key':key},body:JSON.stringify({entries})});
  const payload=await r.json();if(!r.ok)throw Error(payload.error||'Não consegui aplicar o lote.');
  Object.assign(allState,payload.clubs);state=allState[club];images.clear();pendingBatch.clear();
  gameMessage('Lote aplicado',payload.message);
 }catch(e){gameMessage('Não foi possível aplicar o lote',e instanceof TypeError?'Sem conexão com o iniciador. Confere onde o seletor foi aberto.':e.message);}
 finally{busy=false;get('notice').textContent='';loadView();}
}
get('batchApply').onclick=applyBatch;
get('apply').onclick=()=>apply(false);get('play').onclick=()=>apply(true);
(async()=>{try{if(!offline){const r=await fetch('/state');if(!r.ok)throw Error();Object.assign(allState,(await r.json()).clubs);state=allState[club];}
 if(!state.ready)get('installActions').title='Para aplicar, abra pelo Seletor.exe no Windows, com a pasta do PES disponível.';
 }catch{gameMessage('Aviso','Sem conexão com o seletor. Abra pelo Seletor.exe para aplicar uniformes.');}loadView();})();

