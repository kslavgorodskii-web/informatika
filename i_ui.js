const TABS=['path','cards','match','bilety','ref'];
let TAB='path',REF='voprosy';
function go(t){if(!TABS.includes(t))t='path';TAB=t;TABS.forEach(x=>$('#'+x).hidden=x!=t);$$('[data-tab]').forEach(b=>{b.classList.toggle('on',b.dataset.tab==t);b.setAttribute('aria-current',b.dataset.tab==t?'page':'false')});S.tab=t;save();renderAll();scrollTo(0,0);try{history.replaceState(null,'','#'+t)}catch(e){}}
function renderAll(){chips();if(TAB=='path')renderPath();if(TAB=='cards')renderCards();if(TAB=='match')renderMatch()}
function chips(){$('#chS').textContent='🔥 '+liveStreak();$('#chX').textContent='⭐ '+S.xp;$('#chM').textContent=S.mute?'🔇':'🔊'}
const HUE=i=>i*36+130;
function renderPath(){
 const dayXp=S.xpDay[today()]||0,goal=(S.p&&S.p.goal)||50,lessons=[].concat(...UNITS_L());const left=lessons.filter(k=>!S.done[k]).length;
 let days=null;if(S.date){const a=new Date(S.date+'T00:00'),b=new Date();b.setHours(0,0,0,0);days=Math.round((a-b)/864e5)}
 const mastered=DECK.filter(isMast).length;
 let h=`<div class="goal card"><div class="row sb"><b>Цель на сегодня</b><span>${Math.min(dayXp,goal)} / ${goal} XP</span></div><div class="bar"><i style="width:${Math.min(100,dayXp/goal*100)}%"></i></div><p class="sub" style="margin:8px 0 0">${dayXp>=goal?'Цель выполнена! Серия сохранена.':'Пройди один урок, чтобы сохранить серию.'}</p></div>
 <div class="grid2"><div class="card stat"><b>${mastered}</b><span>из ${DECK.length} терминов освоено</span></div><div class="card stat"><b>${lessons.length-left}</b><span>из ${lessons.length} уроков пройдено</span></div></div>
 <div class="card"><div class="row sb"><label for="dt"><b>Дата экзамена</b></label><input type="date" id="dt" value="${S.date}"></div>${days>0?`<p class="sub" style="margin:8px 0 0">Осталось дней: <b>${days}</b>. Чтобы успеть, проходи по ${Math.ceil(left/Math.max(1,days-1))} ур. в день${left?'':' (всё пройдено, повторяй слабые места)'}.</p>`:''}</div>
 <button class="gbtn wide" data-review="1">🎯 Повторить слабые места</button>`;
 UNITS().forEach(u=>{const cs=cardsOf(u.i),m=cs.filter(isMast).length;
  h+=`<section class="unit" style="--h:${HUE(u.i)}"><div class="uh"><div><small>Раздел ${u.i+1}</small><b>${ICON[u.i]} ${u.n}</b></div><button class="gh" data-setc="${u.i}">Карточки</button></div><div class="ubar" title="Освоено ${m} из ${cs.length}"><i style="width:${m/cs.length*100}%"></i></div><div class="nodes">${[0,1,2].map(l=>{const st=S.done[u.i+':'+l]||0;return `<div class="nw n${l}"><button class="node ${st?'dn':''}" data-start="${u.i},${l}" aria-label="Раздел ${u.i+1}, ${['знакомство','практика','босс-уровень'][l]}${st?', звёзд '+st:''}"><span aria-hidden="true">${l==2?'👑':l==1?'✏️':'📖'}</span></button><div class="stars sm" aria-hidden="true">${[1,2,3].map(i=>`<span class="${i<=st?'on':''}">★</span>`).join('')}</div><small>${['Знакомство','Практика','Босс'][l]}</small></div>`}).join('')}</div></section>`});
 $('#path').innerHTML=h}
const UNITS=()=>SEC.map((n,i)=>({i,n}));
const UNITS_L=()=>SEC.map((n,i)=>[0,1,2].map(l=>i+':'+l));
// ---------- карточки
let CS={key:'all',i:0,flip:false,only:false,sh:false,list:[],kn:0,ln:0};
const setList=key=>key=='q'?QCARDS:key=='all'?DECK:key=='star'?[...DECK,...QCARDS].filter(c=>S.star[c.id]):cardsOf(+key);
const setSel=(id,cur)=>`<select id="${id}" aria-label="Набор карточек"><option value="all"${cur=='all'?' selected':''}>Все термины (${DECK.length})</option><option value="q"${cur=='q'?' selected':''}>64 вопроса к экзамену</option><option value="star"${cur=='star'?' selected':''}>★ Избранные</option>${SEC.map((n,i)=>`<option value="${i}"${cur==i?' selected':''}>Раздел ${i+1}: ${n} (${cardsOf(i).length})</option>`).join('')}</select>`;
function rebuild(){let l=setList(CS.key);if(CS.only)l=l.filter(c=>!isMast(c));CS.list=CS.sh?shuf(l):l;CS.i=0;CS.flip=false;CS.kn=0;CS.ln=0}
function renderCards(){if(!CS.list.length&&CS.i==0&&CS.kn+CS.ln==0)rebuild();
 S.cs={key:CS.key,i:CS.i,only:CS.only,sh:CS.sh,kn:CS.kn,ln:CS.ln,ids:CS.list.map(c=>c.id),miss:(CS.miss||[]).map(c=>c.id)};save();
 const c=CS.list[CS.i],n=CS.list.length;let body;
 if(!n)body='<div class="card center"><p>В этом наборе пусто (или всё освоено).</p><button data-cact="all">Показать все карточки</button></div>';
 else if(CS.i>=n)body=`<div class="card center"><div class="big-e">🎉</div><h3>Круг пройден</h3><p>Знаю: <b>${CS.kn}</b> · Учу: <b>${CS.ln}</b></p><div class="row c"><button class="pri" data-cact="again">Ещё раз</button><button data-cact="only">Только то, что ещё учу</button></div></div>`;
 else body=`<div class="fcw"><div class="fc ${CS.flip?'flip':''} ${c.q?'long':''}" id="fcard" data-cact="flip" role="button" tabindex="0" aria-label="Карточка. Нажми, чтобы перевернуть"><div class="face"><small>${CS.flip?'':'Термин'}</small><div>${esc(c.t)}</div></div><div class="face back"><small>Определение</small><div>${esc(c.d)}</div></div></div></div>
 <div class="row c ctl"><button class="no" data-cact="learn">✗ Учу</button><button data-cact="star" aria-label="Избранное" aria-pressed="${!!S.star[c.id]}">${S.star[c.id]?'★':'☆'}</button><button class="yes" data-cact="know">✓ Знаю</button></div><p class="sub c">Пробел — перевернуть · ← учу · → знаю</p>`;
 $('#cards').innerHTML=`<h2>Карточки</h2><div class="row">${setSel('cset',CS.key)}<button id="csh" class="${CS.sh?'on':''}" data-cact="shuf">🔀 Перемешать</button><button class="${CS.only?'on':''}" data-cact="onlyu">Только неосвоенные</button></div>${n?`<div class="bar" style="margin:12px 0"><i style="width:${Math.min(100,CS.i/n*100)}%"></i></div><div class="row sb sub"><span>${Math.min(CS.i+1,n)} / ${n}</span><span>Знаю ${CS.kn} · Учу ${CS.ln}</span></div>`:''}${body}`}
function cardAct(a){const c=CS.list[CS.i];
 if(a=='flip'&&c)CS.flip=!CS.flip;
 else if(a=='know'&&c){c.q?S.known[c.id.slice(1)]=true:S.box[c.id]=Math.min(4,(S.box[c.id]||0)+2);CS.kn++;CS.i++;CS.flip=false;touch()}
 else if(a=='learn'&&c){c.q?delete S.known[c.id.slice(1)]:S.box[c.id]=0;CS.ln++;CS.i++;CS.flip=false;CS.miss=(CS.miss||[]).concat(c)}
 else if(a=='star'&&c){S.star[c.id]=!S.star[c.id]}
 else if(a=='shuf'){CS.sh=!CS.sh;rebuild()}
 else if(a=='onlyu'){CS.only=!CS.only;rebuild()}
 else if(a=='again'){rebuild()}
 else if(a=='only'){CS.list=shuf(CS.miss||[]);CS.miss=[];CS.i=0;CS.kn=0;CS.ln=0;CS.flip=false}
 else if(a=='all'){CS.only=false;rebuild()}
 save();chips();renderCards()}
// ---------- подбор
let M={key:'all',tiles:[],sel:null,done:0,t0:0,pen:0,tm:null,fin:false,started:false};
function newMatch(){clearInterval(M.tm);let pool=shuf(setList(M.key).filter(c=>c.d.length<=62&&c.t.length<=50));if(pool.length<6)pool=pool.concat(shuf(DECK.filter(c=>c.d.length<=62&&c.t.length<=50&&!pool.includes(c))));
 const ps=pool.slice(0,6);M.tiles=shuf(ps.flatMap((c,i)=>[{k:i,s:c.t},{k:i,s:c.d}]));M.sel=null;M.done=0;M.pen=0;M.fin=false;M.started=false;M.gone={}}
function renderMatch(){if(!M.tiles.length)newMatch();
 $('#match').innerHTML=`<h2>Подбор</h2><p class="sub">Соедини термин с определением как можно быстрее. Ошибка добавляет 1 секунду.</p><div class="row">${setSel('mset',M.key)}<button class="pri" data-mact="new">Заново</button></div>
 <div class="row sb" style="margin:12px 0"><b id="mtime" class="big" style="font-size:24px">0,0 с</b><span class="sub" style="margin:0">Рекорд: ${S.best[M.key]?(S.best[M.key]/1000).toFixed(1).replace('.',',')+' с':'—'}</span></div>
 ${M.fin?`<div class="card center"><div class="big-e">⚡</div><h3>${(M.fin/1000).toFixed(1).replace('.',',')} с</h3><p>${M.fin==S.best[M.key]?'Новый рекорд!':'Попробуй побить рекорд'}</p><button class="pri" data-mact="new">Играть ещё</button></div>`:`<div class="mgrid">${M.tiles.map((t,i)=>`<button class="mt ${M.gone[i]?'gone':''} ${M.sel===i?'sel':''}" data-mi="${i}" ${M.gone[i]?'disabled':''}>${esc(t.s)}</button>`).join('')}</div>`}`}
function mtick(){const e=$('#mtime');if(e&&M.started&&!M.fin)e.textContent=(((Date.now()-M.t0)+M.pen)/1000).toFixed(1).replace('.',',')+' с'}
function matchClick(i){if(M.fin||M.gone[i])return;if(!M.started){M.started=true;M.t0=Date.now();M.tm=setInterval(mtick,100)}
 if(M.sel===null||M.sel===i){M.sel=M.sel===i?null:i;return renderMatch()}
 const a=M.tiles[M.sel],b=M.tiles[i];
 if(a.k==b.k&&a.s!=b.s){M.gone[M.sel]=M.gone[i]=1;M.done++;M.sel=null;beep(true);
  if(M.done==6){clearInterval(M.tm);M.fin=Date.now()-M.t0+M.pen;if(!S.best[M.key]||M.fin<S.best[M.key])S.best[M.key]=M.fin;touch();save()}}
 else{M.pen+=1000;beep(false);const j=M.sel;M.sel=null;renderMatch();[j,i].forEach(x=>{const el=$(`[data-mi="${x}"]`);el&&el.classList.add('no')});return}
 renderMatch()}
// ---------- билеты
function drawTicket(){const i=Math.floor(Math.random()*30);window.mockEnd=Date.now()+18e5;$('#mock').innerHTML=`<div class="card"><div class="row sb"><b>Билет № ${i+1}</b><span class="num" id="mt">30:00</span></div><p class="sub">Ответь вслух, потом проверь по тексту. Время условное.</p>${tBody(i)}</div>`}
setInterval(()=>{const e=$('#mt');if(e&&window.mockEnd){const s=Math.max(0,Math.round((mockEnd-Date.now())/1000));e.textContent=Math.floor(s/60)+':'+pad(s%60)}},1000);
$('#bilety').insertAdjacentHTML('afterbegin','<button class="gbtn wide" data-act="draw">🎫 Вытянуть случайный билет</button><div id="mock"></div>');
// ---------- справочник
$('#ref').insertAdjacentHTML('afterbegin','<div class="seg" role="tablist"><button data-ref="voprosy">Вопросы</button><button data-ref="zadachi">Задачи</button><button data-ref="shpora">Шпаргалка</button></div>');
function refGo(r){REF=r;['voprosy','zadachi','shpora'].forEach(x=>$('#'+x).hidden=x!=r);$$('[data-ref]').forEach(b=>b.classList.toggle('on',b.dataset.ref==r))}
// ---------- события
document.addEventListener('click',e=>{const b=e.target.closest('button,[data-cact]');if(!b)return;const d=b.dataset;
 if(d.tab)go(d.tab);
 if(d.start){const[u,l]=d.start.split(',').map(Number);startLesson(u,l)}
 if(d.review)startLesson(-1,0);
 if(d.setc!==undefined){CS.key=d.setc;CS.list=[];CS.i=0;CS.kn=CS.ln=0;go('cards')}
 if(d.act=='quit'){const m=$('#qm');m?m.remove():$('#lesson').insertAdjacentHTML('beforeend','<div class="modal" id="qm"><div class="mc"><h3>Выйти из урока?</h3><p>Урок сохранится, его можно будет продолжить на вкладке «Учиться».</p><button class="gbtn" data-act="stay">Остаться</button><button class="gbtn ghost2" data-act="close">Выйти</button></div></div>')}
 if(d.act=='stay'){$('#qm')&&$('#qm').remove()}
 if(d.act=='close')closeL();
 if(d.act=='retry'){const{u,lv}=L;startLesson(u,lv)}
 if(d.act=='draw')drawTicket();
 if(b.id=='lgo'&&L){const s=L.q[0];if(s.t=='learn'||(s.t=='match'&&L.fb)||L.fb)nextL();else check()}
 if(d.o!==undefined&&L&&!L.fb){L.sel=+d.o;$$('.opt').forEach(x=>x.classList.toggle('sel',x==b));$('#lgo').disabled=false}
 if(b.classList.contains('tile')&&L)tileClick(b);
 if(d.cact)cardAct(d.cact);
 if(d.mact=='new'){newMatch();renderMatch()}
 if(d.mi!==undefined)matchClick(+d.mi);
 if(b.id=='chM'||b.id=='chM2'){S.mute=!S.mute;save();chips()}
 if(d.ref)refGo(d.ref);
 if(d.know){const n=+d.know;S.known[n]=!S.known[n];save();$$(`[data-know="${n}"]`).forEach(x=>{x.classList.toggle('on',S.known[n]);x.textContent=knowTxt(n)});$$(`details[data-q="${n}"]`).forEach(x=>x.classList.toggle('done',S.known[n]))}
 if(d.tk!==undefined){const i=+d.tk;S.tk[i]=!S.tk[i];save();$$(`[data-tk="${i}"]`).forEach(x=>{x.classList.toggle('on',S.tk[i]);x.textContent=tTxt(i)});$$(`details[data-t="${i}"]`).forEach(x=>x.classList.toggle('done',S.tk[i]))}
 if(b.id=='only'){only=!only;b.classList.toggle('on',only);filter()}});
document.addEventListener('input',e=>{if(e.target.id=='lin'&&!L.fb){$('#lgo').disabled=!e.target.value.trim()}if(e.target.id=='find')filter()});
document.addEventListener('change',e=>{const t=e.target;if(t.id=='dt'){S.date=t.value;save();renderPath()}if(t.id=='cset'){CS.key=t.value;rebuild();renderCards()}if(t.id=='mset'){M.key=t.value;newMatch();renderMatch()}});
document.addEventListener('keydown',e=>{
 if(L&&!$('#lesson').hidden){const s=L.q&&L.q[0];if(e.key=='Enter'){const g=$('#lgo');if(g&&!g.disabled){e.preventDefault();g.click()}}
  else if(s&&s.t=='mc'&&!L.fb&&/^[1-4]$/.test(e.key)){const o=$(`.opt[data-o="${e.key-1}"]`);o&&o.click()}return}
 if(TAB=='cards'&&!/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)){if(e.key==' '||e.key=='Spacebar'){e.preventDefault();cardAct('flip')}else if(e.key=='ArrowRight')cardAct('know');else if(e.key=='ArrowLeft')cardAct('learn')}});
let sx=null;document.addEventListener('pointerdown',e=>{sx=e.target.closest('#fcard')?e.clientX:null});
document.addEventListener('pointerup',e=>{if(sx===null)return;const dx=e.clientX-sx;sx=null;if(Math.abs(dx)>70){e.preventDefault();cardAct(dx>0?'know':'learn')}});
window.addEventListener('hashchange',()=>go(location.hash.slice(1)));
refGo('voprosy');
// ---------- резервная копия статистики
const _rp=renderPath;renderPath=function(){_rp();$('#path').insertAdjacentHTML('beforeend',`<div class="card" style="margin-top:22px"><b>Моя статистика</b><p class="sub" style="margin:6px 0">XP: ${S.xp} · серия: ${liveStreak()} дн. · уроков: ${Object.keys(S.done).length}/30 · освоено терминов: ${DECK.filter(isMast).length}/${DECK.length}</p><p class="sub" style="margin:0 0 10px">Профиль и прогресс хранятся в этом браузере. Сохрани копию файлом, чтобы перенести на другое устройство или не потерять при очистке данных.</p><div class="row"><button data-bk="exp">⬇ Сохранить копию</button><button data-bk="imp">⬆ Загрузить копию</button><button data-bk="rst">Сбросить всё</button></div><input type="file" id="bkf" accept=".json,application/json" hidden></div>`)};
document.addEventListener('click',e=>{const b=e.target.closest('[data-bk]');if(!b)return;const k=b.dataset.bk;
 if(k=='exp'){const u=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download='informatika-progress-'+today()+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)}
 if(k=='imp')$('#bkf').click();
 if(k=='rst'&&b.dataset.sure){try{localStorage.removeItem('inf-exam-v2');localStorage.removeItem('inf-exam-v1')}catch(x){}location.reload()}
 else if(k=='rst'){b.dataset.sure=1;b.textContent='Точно сбросить? Нажми ещё раз'}});
document.addEventListener('change',e=>{if(e.target.id!='bkf')return;const f=e.target.files[0];if(!f)return;f.text().then(t=>{try{const o=JSON.parse(t);if(typeof o!='object'||!('xp' in o))throw 0;S=Object.assign(BLANK(),o);restoreCards();save();renderAll()}catch(x){alert('Не удалось прочитать файл копии')}})});
