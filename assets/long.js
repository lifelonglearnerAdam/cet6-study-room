'use strict';
const sheetIds = Object.keys(P).sort().reverse();
const hasListen = id => Boolean(P[id]?.q[1]);
function sectionsForPaper(id){
 return hasListen(id)?Object.keys(SEC):['R1','R2','M','C'];
}
for(const [id,p] of Object.entries(P)) if(p.topics)topic[id]=p.topics;
function bookTools(id){
 const actions=[];
 if(P[id]){
  if(hasListen(id))actions.push(link('长对话','#practice/'+id+'/L1','btn'),link('听力篇章','#practice/'+id+'/L3','btn'),link('讲话与讲座','#practice/'+id+'/L5','btn'));
  actions.push(link('仔细阅读','#practice/'+id+'/R1','btn'),link('段落匹配','#practice/'+id+'/M','btn'),link('选词填空','#practice/'+id+'/C','btn'));
 }
 if(TR.some(t=>t.id===id))actions.push(link('逐句翻译','#translation/'+id+'/1','btn'));
 if(ES.some(e=>e.id===id))actions.push(link('作文本题','#writing/'+id,'btn'));
 return actions.length?`<div class="actions">${actions.join('')}</div>`:'';
}
function sheetCard(id){
 const t=TR.find(x=>x.id===id);return `<article class="card"><div class="tags"><span class="tag">${hasListen(id)?'听力 + 阅读 · 55 题':'完整阅读 · 30 题'}</span>${!P[id].extra?'<span class="tag warm">可分段精听</span>':''}</div><h3>${paperName(id)}</h3><p><b>阅读：</b>${esc(topic[id][0])}；${esc(topic[id][1])}。${t?' <b>翻译：</b>'+esc(t.title)+'。':''}</p>${link('打开这份 HTML 长卷 →','#long/'+id,'btn primary')}<div class="actions">${hasListen(id)?link('只练听力','#practice/'+id+'/full',''):''} ${link('只练阅读','#practice/'+id+'/R1','')}</div></article>`;
}
function practiceDirectory(){return title('听力与阅读 · 直接做真题','7 套完整听力与阅读，另有 5 套完整阅读。做之前不显示答案；交卷后看中文解析，错题可单独回做。','03 / PRACTICE ROOM')+`<div class="actions">${link('边听边看原稿','#t','btn primary')}${link('盲听 2026.06 第二套','#practice/2026-06-2/full','btn')}${link('先用 4 分钟听一段','#practice/2026-06-2/L1','btn')}${link('看整卷目录','#long','btn')}</div><div class="subhead"><h2>按考次练</h2></div><div class="shelf">${sheetIds.map(sheetCard).join('')}</div>`;}
views.long = id => {
 if(!P[id])return title('模考备用','在下面选一份练习。只想练单一题型时，直接回到分题练习。','CET-6 / 完整试题')+`<section class="panel"><label>模考卷 <select data-nav="long/"><option value="">请选择</option>${sheetIds.map(k=>`<option value="${k}">${paperName(k)} · ${hasListen(k)?'四项齐全':'阅读与翻译'}</option>`).join('')}</select></label><div class="actions">${link('返回分题练习','#home','btn primary')}${link('整套盲听','#practice/2026-06-2/full','btn')}</div></section>`;
 const p=P[id],t=TR.find(v=>v.id===id),e=ES.find(v=>v.id===id);
 const secs=hasListen(id)?['full','C','M','R1','R2']:['C','M','R1','R2'];
 const display={full:'听力',C:'选词填空',M:'长篇匹配',R1:'仔细阅读一',R2:'仔细阅读二'};
 const block=(sec)=>{
  const [lo,hi]=SEC[sec],nums=range(lo,hi),key=id+'/'+sec,done=!!S.graded[key];
  const score=nums.filter(n=>S.answers[answerKey(id,n,sec)]===p.q[n].a).length;
  const selected=nums.filter(n=>S.answers[answerKey(id,n,sec)]).length;
  const material=sec==='full'?`<p>盲听时先看选项；想边听边读，可随时展开下方原稿。</p>${player(BOOK[id].files.audio.local,true)}${transcriptInline(id,'full')}`:readingMaterial(id,sec);
  return `<section id="sheet-${sec}" class="panel sheet-section"><div class="subhead"><h2>${display[sec]} · Q${lo}–${hi}</h2>${act('回到本卷目录','sheet-scroll','top')}</div>${material}<div class="subhead"><h3>本节答题卡</h3></div><div class="grid2">${nums.map(n=>qCard(id,n,done,sec)).join('')}</div><div class="toolbar spread"><b data-long-progress="${sec}">${done?'答对 '+score:'已选 '+selected} / ${nums.length}</b>${done?act('重做本节','resetgroup',key):act('提交本节并看讲解','grade',key,'primary')}</div></section>`;
 };
 const jumps=[...(e?[['writing','作文']]:[]),...secs.map(s=>[s,display[s]]),...(t?[['translation','翻译']]:[])];
 return crumb([['整卷目录','#long'],[paperName(id)]])+title(paperName(id)+' · 模考',hasListen(id)?'写作、听力、阅读和翻译都在这页；点击目录可直接跳到薄弱项。':'本页收录完整阅读三类题型和翻译；不拿其他卷的听力替代本卷。','CET–6 / 原卷通读')+`<div class="panel" id="sheet-top"><div class="row"><b>本卷目录</b>${glossSwitch()}</div><div class="actions">${jumps.map(([s,label])=>act(label,'sheet-scroll',s)).join('')}</div><p class="micro">同一卷的分项练习共用作答记录。${external('核对卷面 PDF',BOOK[id].files.paper.local)} · ${external('对照参考解析',BOOK[id].files.key.local)}</p></div><div class="stack sheet-flow">${e?`<section class="panel sheet-section" id="sheet-writing"><span class="eyebrow">PART I / 写作</span><h2>${esc(e.title)}</h2><p>30 分钟，150–200 词。按本卷要求以给定首句开头，可评论、举例或结合经历展开。</p><p class="en">${esc(e.opening)}</p>${draft('w-'+id,'我的作文','先用一句话写出你的观点，再给一个具体例子。',6)}${detail('写完再看：思路与参考范文',`<p>${esc(e.plan)}</p>`+e.paras.map(s=>`<p class="en">${gloss(s,5)}</p>`).join('')+`<p>${esc(e.lesson)}</p>`)}${link('检查字数与首句','#writing/'+id,'')}</section>`:''}${secs.map(block).join('')}${t?`<section class="panel sheet-section" id="sheet-translation"><span class="eyebrow">PART IV / 翻译</span><h2>${esc(t.title)}</h2><p class="original">${t.rows.map(r=>esc(r[0])).join('')}</p>${draft('t-'+id+'-all','我的整段译文','先译再展开参考。',7)}${detail('逐句核对译法、搭配和易漏信息',t.rows.map((r,i)=>`<div class="sent"><b>句 ${i+1}</b>　${esc(r[0])}<p>${esc(r[1])}</p><blockquote class="en">${gloss(r[2])}</blockquote><p>${esc(r[3])}</p></div>`).join(''))}${link('去逐句练、收藏难句','#translation/'+id+'/1','btn')}</section>`:''}</div><div class="actions">${act('回到本卷目录','sheet-scroll','top')}${link('换一套长卷','#long','btn primary')}</div>`;
};
handlers['sheet-scroll']=id=>document.getElementById('sheet-'+id)?.scrollIntoView({block:'start'});
main.addEventListener('change',e=>{if(current[0]!=='long'||!e.target.dataset.answer)return;const id=current[1],n=Number(e.target.dataset.answer.split(':').pop());const s=n<=25?'full':groupFor(id,n),el=$(`[data-long-progress="${s}"]`);if(el&&!S.graded[id+'/'+s]){const [lo,hi]=SEC[s];el.textContent='已选 '+range(lo,hi).filter(i=>S.answers[answerKey(id,i,s)]).length+' / '+(hi-lo+1);}});
views.transread = () => title('翻译长读 · 20 段原题','每段中文都直接展示。先挑一个题材口译，再展开参考英文和逐句拆解。需要打字时，点“独立翻译”，草稿会保存在当前浏览器。','TRANSLATION / 2017—2026')+`<section class="panel" id="sheet-top"><div class="row"><b>按题材跳转</b>${glossSwitch()}</div><div class="actions">${TR.map(t=>act(t.title,'sheet-scroll',t.id)).join('')}</div></section><div class="stack sheet-flow">${TR.map((t,i)=>`<article class="panel sheet-section" id="sheet-${t.id}"><span class="tag">${paperName(t.id)} · ${esc(t.tag)}</span><h2>${i+1}. ${esc(t.title)}</h2><p class="original">${t.rows.map(r=>esc(r[0])).join('')}</p>${detail('展开整段参考英文',`<p class="en">${t.rows.map(r=>gloss(r[2],4)).join(' ')}</p>`)}${detail('展开逐句主干与易错点',t.rows.map((r,j)=>`<div class="sent"><b>句 ${j+1}</b>　${esc(r[0])}<p>${esc(r[1])}</p><p class="en">${gloss(r[2])}</p><p>${esc(r[3])}</p></div>`).join(''))}<div class="actions">${link('独立翻译','#translation/'+t.id+'/all','btn primary')}${link('只练第一句','#translation/'+t.id+'/1','btn')}${act('回题材目录','sheet-scroll','top')}</div></article>`).join('')}</div>`;
