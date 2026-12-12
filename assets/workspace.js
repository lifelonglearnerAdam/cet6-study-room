/* One study surface. Hash links preserve browser history and all earlier bookmarks. */
'use strict';
const GUIDE=window.FIELD_GUIDE;
const typeOrder=['translate','write','dialogue','passage','talk','close','match','cloze'];
const audioType=i=>i<2?'dialogue':i<4?'passage':'talk';
const typeForSec=s=>/^L[1-7]$/.test(s)?audioType(+s[1]-1):({R1:'close',R2:'close',M:'match',C:'cloze'})[s];
const units=Object.fromEntries(typeOrder.map(k=>[k,[]]));
const getYear=id=>id.slice(0,4);
const unitSlug=(id,sec)=>`${id}/${sec}`;
const addUnit=(type,id,section,label,href,graded=true)=>{
 units[type].push({type,id,section,label,href,graded,year:getYear(id),key:unitSlug(id,section)});
};
for(const t of TR)addUnit('translate',t.id,'translate',t.title,'#translation/'+t.id+'/1',false);
for(const e of ES)addUnit('write',e.id,'write',e.title,'#writing/'+e.id,false);
for(const id of sheetIds){
 for(const section of ['R1','R2','M','C']){
  const slot={R1:0,R2:1,M:2,C:3}[section];
  addUnit(typeForSec(section),id,section,topic[id][slot],`#practice/${id}/${section}`);
 }
}
for(const id of scriptIds){
 SCRIPT_BOOK[id].groups.forEach((g,i)=>{
  const sec='L'+(i+1),interactive=hasListen(id);
  addUnit(audioType(i),id,sec,window.LISTENING_TOPICS[id][i],
   `#${interactive?'practice':'listen'}/${id}/${sec}`,interactive);
 });
}
for(const type of typeOrder){
 units[type].sort((a,b)=>b.id.slice(0,7).localeCompare(a.id.slice(0,7))||Number(b.graded)-Number(a.graded)||a.id.localeCompare(b.id)||a.section.localeCompare(b.section));
}
function unitByKey(type,key){return units[type]?.find(x=>x.key===key);}
function unitDefault(type){
 const saved=unitByKey(type,S.pref['last-'+type]);if(saved)return saved;
 if(type==='translate')return unitByKey(type,'2026-06-2/translate');
 const all=units[type];return all.find(x=>x.id==='2026-06-2')||all[0];
}
function resolveUnit(parts){
 const [page,id,sec]=parts;
 if(page==='home')return unitDefault(typeOrder.includes(S.pref.lastType)?S.pref.lastType:'translate');
 if(page==='translation'&&id!=='phrases')return id==='quick'?unitByKey('translate','2026-06-2/translate'):unitByKey('translate',unitSlug(id,'translate'))||unitDefault('translate');
 if(page==='writing'&&!FR.some(f=>f.id===id))return unitByKey('write',unitSlug(id,'write'))||unitDefault('write');
 if(page==='practice'&&!id)return unitDefault('close');
 if(['practice','listen'].includes(page)&&typeForSec(sec))return unitByKey(typeForSec(sec),unitSlug(id,sec))||null;
 return null;
}
function unitState(u){
 if(u.type==='translate')return S.ticks['manual-'+u.key]?'已自查':Object.keys(S.draft).some(k=>k.startsWith('t-'+u.id+'-')&&S.draft[k].trim())?'有草稿':'';
 if(u.type==='write')return S.ticks['manual-'+u.key]?'已自查':S.draft['w-'+u.id]?.trim()?'有草稿':'';
 if(!u.graded)return S.ticks['manual-'+u.key]?'已听过':'';
 const [a,b]=SEC[u.section],numbers=range(a,b);
 if(S.graded[u.key])return '已核对 '+numbers.filter(n=>S.answers[answerKey(u.id,n,u.section)]===P[u.id].q[n].a).length+'/'+numbers.length;
 return numbers.some(n=>S.answers[answerKey(u.id,n,u.section)])?'作答中':'';
}
function shortLabel(u){
 const ym=u.id.slice(0,7).replace('-','.');const base=window.SHARED_AUDIO[u.id.slice(0,7)]&&u.section.startsWith('L')?ym+' 共用':ym+' '+setLabel(BOOK[u.id]);
 const scope=u.section.startsWith('L')?(u.graded?' · 可作答':' · 听读'):'';
 return `${base} · ${u.label}${scope}`;
}
const unitFilter={};
function filteredUnits(u){
 const f=unitFilter[u.type]||{};
 if((f.year&&f.year!==u.year)||(f.quiz&&!u.graded))delete unitFilter[u.type];
 const state=unitFilter[u.type]||{};
 return units[u.type].filter(v=>(!state.year||v.year===state.year)&&(!state.quiz||v.graded));
}
function switchboard(u){
 const ids=filteredUnits(u);const state=unitFilter[u.type]||{};const years=[...new Set(units[u.type].map(x=>x.year))];
 const at=ids.indexOf(u),audio=u.section.startsWith('L');
 const options=ids.map(v=>{const state=unitState(v);return [v.key,shortLabel(v)+(state?' · '+state:'')];});
 const radio=typeOrder.map((type,i)=>{
  const info=GUIDE[type],count=units[type].length;
  return `<a href="${unitDefault(type).href}" class="type-key" data-kind="${type}" aria-current="${type===u.type}"><span class="type-name">${info.name}</span><span class="type-count">${count} ${info.label} · ${info.weight}</span></a>`;
 }).join('');
 const btn=(step,label)=>`<button type="button" data-act="pick-step" data-v="${step}" ${at+step<0||at+step>=ids.length?'disabled':''}>${label}</button>`;
 const noun=GUIDE[u.type].label;
 return `<section class="workbench" aria-label="选择专项"><div class="row spread"><h1>分题练习</h1><span class="micro">${link('做题记录','#errors','')} · ${link('原卷资料','#archive','')}</span></div>
 <div class="type-switch" aria-label="选择题型">${radio}</div>
 <div class="unit-chooser"><div class="chooser-main"><label><span class="sr">按年份筛选</span>${select('unit-year',[['','所有年份'],...years.map(y=>[y,y+' 年'])],state.year||'')}</label>
 <label class="unit-choice"><span class="sr">选择本题型的真题</span>${select('unit-select',options,u.key)}</label></div>
 <div class="row spread chooser-tools"><div class="row">${btn(-1,'上一'+noun)}${btn(1,'下一'+noun)}<span class="micro">${at+1} / ${ids.length}</span></div>
 ${audio?`<label class="quiz-filter"><input type="checkbox" id="only-quiz" ${state.quiz?'checked':''}>只看可作答</label>`:`<span class="micro">${esc(GUIDE[u.type].time)}</span>`}</div></div></section>`;
}
let currentUnit=null;
function showUnit(next){
 if(!next)return;
 if(location.hash===next.href){render();window.scrollTo(0,0);}else location.hash=next.href;
}
handlers['pick-step']=n=>{if(currentUnit){const list=filteredUnits(currentUnit);showUnit(list[list.indexOf(currentUnit)+Number(n)]);}};
main.addEventListener('change',e=>{
 const el=e.target,u=currentUnit;if(!u)return;
 if(el.id==='unit-select')showUnit(unitByKey(u.type,el.value));
 if(el.id==='unit-year'||el.id==='only-quiz'){
  const filter={year:$('#unit-year').value,quiz:!!$('#only-quiz')?.checked};
  let list=units[u.type].filter(v=>(!filter.year||v.year===filter.year)&&(!filter.quiz||v.graded));
  if(!list.length){
   if(el.id==='only-quiz')filter.year='';else filter.quiz=false;
   list=units[u.type].filter(v=>(!filter.year||v.year===filter.year)&&(!filter.quiz||v.graded));
   notice('这个年份仅提供听读，已调整筛选。');
  }
  unitFilter[u.type]=filter;
  if(list.includes(u)){
   const board=$('.workbench');if(board)board.outerHTML=switchboard(u);
  }else showUnit(list[0]);
 }
});
function listenOnly(u){
 const g=+u.section[1]-1,entry=SCRIPT_BOOK[u.id].groups[g],src=groupClip(u.id,g);
 const id=u.id+'-'+u.section;
 return `<section class="panel listen-practice"><div class="row spread"><b>${partLabel(g)} · Q${entry.lo}–${entry.hi}</b><span class="tag">听读自测</span></div>
 ${player(src)}<p class="micro">这组提供原声和口播问题，可用自己的话复述。没有配套判分选项。</p>
 ${draft('listen-'+id,'我听到的要点','记录人物、转折或结论。播放结束后展开原稿核对。',3)}
 ${transcriptInline(u.id,u.section)}${tick('manual-'+u.key,'已听过并核对本组原文')}</section>`;
}
function slimExercise(u,parts){
 const [slug,id,section,qnum]=parts;
 if(u.type==='translate')return views.translation(u.id,slug==='translation'&&id===u.id?section:slug==='home'?(S.pref.translateStep||'1'):'1',true);
 if(u.type==='write')return essayDesk(ES.find(e=>e.id===u.id),true);
 if(!u.graded)return listenOnly(u);
 return views.practice(u.id,u.section,qnum,true);
}
function workspace(u,parts){
 currentUnit=u;S.pref.lastType=u.type;S.pref['last-'+u.type]=u.key;
 if(u.type==='translate'&&parts[0]==='translation')S.pref.translateStep=parts[1]==='quick'?'1':parts[2]||'1';
 save();
 const audio=u.section.startsWith('L');
 const titleText=u.label;
 const b=audio?trackLabel(u.id).replace(' 年 ','.').replace(' 月 · 第 ', ' · 卷 ').replace(' 套','')+' · '+partLabel(Number(u.section[1])-1).replace('讲话与讲座','讲座'):paperName(u.id);
 const self=['write','translate'].includes(u.type)?`<div class="row spread self-review">${tick('manual-'+u.key,'已核对这篇练习')} ${link('查看收藏与错题','#errors','micro')}</div>`:'';
 const extra=u.type==='translate'?`<div class="actions">${link('主题短语 · 中译英','#translation/phrases','')}${link('翻译难句','#errors/translation','')}</div>`:u.type==='write'?detail('需要框架？三类句型默写',framesDesk(FR[0].id)):'';
 const next=filteredUnits(u)[filteredUnits(u).indexOf(u)+1];
 return switchboard(u)+`<section class="active-unit" data-active-type="${u.type}" aria-label="当前练习">
 <div class="unit-caption"><div><div class="micro">${esc(b)}</div><h2>${esc(titleText)}</h2></div><span class="tag">${u.type==='write'?esc(ES.find(e=>e.id===u.id).form||'给定首句'):u.type==='translate'?esc(TR.find(t=>t.id===u.id).tag):u.graded?'真题 · 可判分':'原声跟读'}</span></div>
 ${quickGuide(u.type)}${slimExercise(u,parts)}${self}${extra}</section>
 ${window.dailyControls?.(u)||''}
 <div class="unit-end"><a href="#s/${u.type}">看${GUIDE[u.type].name}技巧</a>${next?act('下一'+GUIDE[u.type].label+' →','pick-step','1','primary'):act('回到题型选择','top-unit')}</div>
 ${plansPanel()}${detail('模考和历史资料',`<p>需要计时模拟时，再切换到完整试卷。分组练习的听力答案和整套盲听分开保存。</p><div class="actions">${link('整套盲听','#practice/2026-06-2/full','btn')}${link('选择模考卷','#long','btn')}${link('历年 PDF 与原始录音','#archive','btn')}${link('考场速查','#guide','btn')}</div>`)}`;
}
handlers['top-unit']=()=>window.scrollTo({top:0,behavior:'smooth'});
function studyContent(parts){
 currentUnit=null;const u=resolveUnit(parts);if(u)return workspace(u,parts);
 const [slug,...args]=parts;
 return views[slug](...args);
}
views.home=()=>workspace(unitDefault('translate'),['home']);
views.listen=()=>views.t();
