'use strict';
const SEC={full:[1,25,'整套盲听'],L1:[1,4,'长对话 1'],L2:[5,8,'长对话 2'],L3:[9,11,'听力篇章 1'],L4:[12,15,'听力篇章 2'],L5:[16,18,'讲话与讲座 1'],L6:[19,21,'讲话与讲座 2'],L7:[22,25,'讲话与讲座 3'],R1:[46,50,'仔细阅读 1'],R2:[51,55,'仔细阅读 2'],M:[36,45,'段落匹配'],C:[26,35,'选词填空']};
const topic={'2026-06-2':['工作中的自律','青少年与屏幕时间','森林恢复','金融危机'],'2025-12-1':['友谊与个人成就','教育公平','餐厅机器人','从中年开始运动']};
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>i+a);
const groupFor=(id,n)=>n<=25?'L'+(P[id].groups.findIndex(g=>g.lo<=n&&g.hi>=n)+1):n<36?'C':n<46?'M':n<51?'R1':'R2';
function player(src,blind=false){return window.CET6_WEB.player(src,blind);}
handlers.rewind=()=>{const a=$('#study-audio');if(a&&Number.isFinite(a.duration))a.currentTime=Math.max(fileBounds(a)[0],a.currentTime-5);};
main.addEventListener('change',e=>{if(e.target.id==='speed'&&$('#study-audio'))$('#study-audio').playbackRate=Number(e.target.value);});
const answerKey=(id,n,mode)=>id+(mode==='full'?':full:':mode==='retry'?':retry:':':')+n;
function qCard(id,n,show,mode){
 const p=P[id],q=p.q[n],key=answerKey(id,n,mode),history=id+':'+n;
 const choice=S.answers[key]||'',listening=n<26,ok=choice===q.a;
 let body='';
 if(q.o){
  body=Object.entries(q.o).map(([letter,text])=>{
   const style=show&&letter===q.a?'correct':show&&letter===choice?'wrong':'';
   return `<label class="choice ${style}"><input type="radio" name="q-${key}" value="${letter}" data-answer="${key}" ${choice===letter?'checked':''} ${show?'disabled':''}><b>${letter}.</b> <span lang="en">${listening&&!show?esc(text):gloss(text,3)}</span></label>`;
  }).join('');
 }else{
  const opts=n<36?Object.entries(p.cloze.bank).map(([l,v])=>[l,l+' · '+v]):p.match.p.map(([l])=>[l,'段落 '+l]);
  body=`<label>我的答案 <select data-answer="${key}" ${show?'disabled':''}><option value="">请选择</option>${opts.map(([l,v])=>`<option value="${l}" ${choice===l?'selected':''}>${esc(v)}</option>`).join('')}</select></label>`;
 }
 const reasons=['未标记','生词或搭配','漏听 / 连读','说话人错位','忽略转折 / 否定','范围或程度变化','定位失误','时间不够'];
 const reason=!ok&&S.errors[history]?`<label class="micro">标记错因 <select data-reason="${history}">${reasons.map(v=>`<option ${S.errors[history].reason===v?'selected':''}>${v}</option>`).join('')}</select></label>`:'';
 const why=show?`<div class="feedback ${ok?'':'bad'}"><strong>${ok?'✓ 答对':'需复盘'} · ${choice?'你选 '+choice:'未作答'} ／ 参考答案 ${q.a}${n>25&&n<36?' · '+esc(p.cloze.bank[q.a]):''}</strong><p>${esc(EXAM_NOTES[id][n-1])}</p>${reason}<div class="feedback-tool">${act('看这题的做法','question-tip',history)}<div hidden></div></div></div>`:'';
 const stem=listening?(show?`<p class="qtitle en" lang="en">${esc(SCRIPT_BOOK[id]?.questions[n]||q.q)}</p>`:'<span class="micro">　问题由录音读出</span>'):`<p class="qtitle en">${n<36?'第 '+n+' 空':gloss(q.q,4)}</p>`;
 return `<article class="qcard" id="q-${n}"><span class="numtag">Q${n}</span>${stem}<div role="group" aria-label="第 ${n} 题选项">${body}</div>${why}</article>`;
}
function readingMaterial(id,sec){
 const p=P[id];
 if(sec==='C')return `<h3>${topic[id][3]}</h3><p class="micro">每个词最多用一次。已选词会在词库中标出。</p><div class="optionbank">${Object.entries(p.cloze.bank).map(([l,v])=>`<span class="bw" data-bank-item="${l}"><b>${l}</b> ${gloss(v,1)}</span>`).join('')}</div><div class="en">${p.cloze.p.map(s=>`<p>${gloss(s).replace(/__(\d+)__/g,'<button class="numtag jump-blank" type="button" data-act="jump-question" data-v="$1">$1 ____</button>')}</p>`).join('')}</div>`;
 if(sec==='M')return `<h3 class="en">${esc(p.match.title)}</h3><p class="micro">同一段可重复匹配。先记题干的专名、数字或动作。</p><div class="en">${p.match.p.map(([l,s])=>`<p id="para-${l}"><b class="numtag">${l}</b> ${gloss(s,8)}</p>`).join('')}</div>`;
 return `<h3>${topic[id][sec==='R1'?0:1]}</h3><div class="en">${p.read[sec==='R1'?0:1].map((s,i)=>`<p><span class="numtag">§${i+1}</span> ${gloss(s,7)}</p>`).join('')}</div>`;
}
function updateBank(){
 const values=$$('select[data-answer]').map(el=>el.value).filter(Boolean);
 $$('[data-bank-item]').forEach(el=>el.classList.toggle('used',values.includes(el.dataset.bankItem)));
 $$('.jump-blank').forEach(b=>{const pick=$('#q-'+b.dataset.v+' select[data-answer]');if(pick)b.textContent=b.dataset.v+' '+(pick.value||'____');});
}
handlers['jump-question']=n=>{const el=$('#q-'+Number(n));if(el){focusQuestion(n);el.querySelector('select')?.focus({preventScroll:true});}};
function focusQuestion(n){
 requestAnimationFrame(()=>{
  const q=$('#q-'+Number(n));if(!q)return;
  if($('#questions-slot')&&innerWidth<851){const r=$('.stickyread');r.classList.add('peek');$('[data-act="reader-peek"]',r).textContent='展开原文';}
  q.scrollIntoView({block:'start'});
 });
}
views.practice=(id,sec='full',qnum='',compact=false)=>{
 if(!P[id])return practiceDirectory();const modes=sectionsForPaper(id);if(!modes.includes(sec))sec=modes[0];
 const [lo,hi,label]=SEC[sec],nums=range(lo,hi),p=P[id],listening=lo<26,blind=sec==='full',key=id+'/'+sec,graded=!!S.graded[key];
 const score=nums.filter(n=>S.answers[answerKey(id,n,sec)]===p.q[n].a).length;
 const readControls=`<div class="row spread read-controls">${glossSwitch()}${act('开始 '+(sec==='M'?15:sec==='C'?5:10)+' 分钟计时','start-time',sec==='M'?15:sec==='C'?5:10)}</div>`;
 let head=compact?(listening?'':readControls):title(label,'按考场节奏连续听完。交卷后再看判分，原稿可按需展开。',paperName(id));
 if(blind)head+=`<div class="toolbar"><label>选择录音 <select data-nav="practice/" id="full-picker">${sheetIds.filter(hasListen).map(k=>`<option value="${k}/full" ${id===k?'selected':''}>${paperName(k)}</option>`).join('')}</select></label>${link('拆成题组练','#practice/'+id+'/L1','btn')}</div>`;
 const qs=nums.map(n=>qCard(id,n,graded,sec)).join('');const answered=nums.filter(n=>S.answers[answerKey(id,n,sec)]).length;
 const labelScore=graded?`本组答对 ${score} / ${nums.length} 题`:`已选 <span id="answered">${answered}</span> / ${nums.length} 题`;
 const submit=`<div class="toolbar spread"><b>${labelScore}</b><div class="row">${graded?act('重新盲做本组','resetgroup',key):act('提交本组并看讲解','grade',key,'primary')}${graded?link('错题本 →','#errors',''):''}</div></div>`;
 let body='';
 if(listening){
  const src=blind?BOOK[id].files.audio.local:groupClip(id,Number(sec.slice(1))-1);
  body=`<div class="panel listening-player"><div class="row spread"><b>${blind?'原卷整轨 · 不剪辑':'原卷分段 · 含本组问题'}</b><span class="tag">在线音频</span></div>${player(src,blind)}</div>${transcriptInline(id,sec)}<div class="subhead"><h2>答题卡 · Q${lo}–${hi}</h2><small>先作答，再看解释</small></div><div class="grid2">${qs}</div>${submit}`;
 }else{
  body=`<div class="practicegrid"><section class="panel stickyread"><div class="passagebox" tabindex="0" aria-label="原文，可上下滚动">${readingMaterial(id,sec)}</div><div class="reader-links">${act('去答题','go-answer')}${act('收起原文','reader-peek')}</div></section><div class="questions" id="questions-slot">${qs}${submit}</div></div>`;
 }
 renderSide=()=>{if(sec==='C')updateBank();if(qnum&&nums.includes(Number(qnum)))focusQuestion(qnum);};return head+body;
};
handlers['reader-peek']=(_,b)=>{const el=b.closest('.stickyread');el.classList.toggle('peek');b.textContent=el.classList.contains('peek')?'展开原文':'收起原文';};
handlers['go-answer']=()=>{const el=$('.stickyread');el.classList.add('peek');$('[data-act="reader-peek"]',el).textContent='展开原文';$('#questions-slot').scrollIntoView({block:'start'});};
main.addEventListener('change',e=>{
 const key=e.target.dataset.answer;
 if(key){
  const n=Number(key.split(':').pop());
  if(n>=26&&n<=35&&e.target.value&&current[0]!=='retry'){
   const dup=$$('select[data-answer]').find(el=>el!==e.target&&el.value===e.target.value&&Number(el.dataset.answer.split(':').pop())<=35);
   if(dup){notice('这个词已用于第 '+dup.dataset.answer.split(':').pop()+' 空。先改掉那一空再使用。');e.target.value=S.answers[key]||'';return;}
  }
  S.answers[key]=e.target.value;save();if(n>=26&&n<=35)updateBank();
  const [id,sec]=currentUnit?[currentUnit.id,currentUnit.section]:current.slice(1);
  if(P[id]&&SEC[sec]&&$('#answered')){const [a,b]=SEC[sec];$('#answered').textContent=range(a,b).filter(i=>S.answers[answerKey(id,i,sec)]).length;}
 }
 const r=e.target.dataset.reason;if(r&&S.errors[r]){S.errors[r].reason=e.target.value;save();}
});
function markAttempt(id,n,sec){
 const k=id+':'+n,chosen=S.answers[answerKey(id,n,sec)]||'',old=S.errors[k];
 if(chosen!==P[id].q[n].a)S.errors[k]={at:Date.now(),chosen,times:(old?.times||0)+1,resolved:false,reason:old?.reason||'未标记'};
 else if(old)old.resolved=true;
}
handlers.grade=key=>{
 const [id,sec]=key.split('/'),[lo,hi]=SEC[sec],nums=range(lo,hi),ls=nums.filter(n=>!S.answers[answerKey(id,n,sec)]);
 if(ls.length&&!confirm(`还有 ${ls.length} 题未选。现在交卷？未作答题会进入错题本。`))return;
 for(const n of nums)markAttempt(id,n,sec);S.graded[key]=true;save();render();
 focusQuestion(nums.find(n=>S.answers[answerKey(id,n,sec)]!==P[id].q[n].a)||lo);notice('已判分，错题已保存。可在每题下方查看做法。');
};
handlers.resetgroup=key=>{if(!confirm('清除本组的当前选项并收起答案？错题历史会保留。'))return;const [id,sec]=key.split('/'),[lo,hi]=SEC[sec];for(const n of range(lo,hi))delete S.answers[answerKey(id,n,sec)];delete S.graded[key];save();render();window.scrollTo(0,0);};
handlers.retryone=key=>{const [id,no]=key.split(':');delete S.answers[answerKey(id,no,'retry')];delete S.graded['retry/'+key];save();location.hash='retry/'+id+'/'+no;};
views.retry=(id,no)=>{
 const n=Number(no),p=P[id];if(!p?.q[n])return views.errors();const sec=groupFor(id,n),done=!!S.graded['retry/'+id+':'+n];
 const source=n<=25?player(groupClip(id,Number(sec.slice(1))-1))+transcriptInline(id,sec):`<div class="passagebox" tabindex="0">${readingMaterial(id,sec)}</div>`;
 return crumb([['错题本','#errors'],[paperName(id)]])+title('错题回做 · Q'+n,'只提交这一题；这次回做不会改动你的整卷作答。','RECALL / ORIGINAL QUESTION')+`<div class="toolbar">${glossSwitch()}</div><div class="practicegrid"><section class="panel">${source}</section><div>${qCard(id,n,done,'retry')}<div class="actions">${done?link('返回错题本 →','#errors','btn primary'):act('提交这一题','retry-grade',id+':'+n,'primary')}</div></div></div>`;
};
handlers['retry-grade']=key=>{const [id,no]=key.split(':'),n=Number(no);if(!S.answers[answerKey(id,n,'retry')]){notice('先选本题的答案。');return;}markAttempt(id,n,'retry');S.graded['retry/'+key]=true;save();render();notice(S.errors[key]?.resolved?'已移入“已回做正确”。':'错因已保留，可稍后再试。');};
