'use strict';
const SCRIPT_BOOK = window.LISTENING_SCRIPTS;
const scriptIds = Object.keys(SCRIPT_BOOK).sort().reverse();
const scriptDefault = '2026-06-2';
const trackLabel = id => window.SHARED_AUDIO[id.slice(0,7)] ? `${id.slice(0,7)} · 本期共用录音` : paperName(id);
const partLabel = i => i<2 ? `A · 长对话 ${i+1}` : i<4 ? `B · 听力篇章 ${i-1}` : `C · 讲话 / 讲座 ${i-3}`;
function scriptIdFor(id){
 if(SCRIPT_BOOK[id])return id;
 const ym=BOOK[id]?.ym;
 return ym&&window.SHARED_AUDIO[ym]&&SCRIPT_BOOK[ym+'-2']?ym+'-2':null;
}
function manuscriptGroup(id,i){
 const book=SCRIPT_BOOK[id],group=book.groups[i];
 const rows=P[id]?.groups?.[i]?.script||group.script;
 const questionMarkup=range(group.lo,group.hi).map(n=>{
  const question=book.questions[n]||P[id]?.q[n]?.q||'';
  return question?`<p><b>Q${n}.</b> <span lang="${question.startsWith('口播问意')?'zh-CN':'en'}">${esc(question)}</span></p>`:'';
 }).join('');
 return `<div class="script-text en" lang="en">${rows.map(([who,s])=>`<p class="script-line">${who?`<b class="speaker" aria-label="${who==='W'?'女声':'男声'}">${esc(who)}</b> `:''}${gloss(s,6)}</p>`).join('')}</div>${questionMarkup?detail(`口播问题 · Q${group.lo}–${group.hi}`,questionMarkup):'<p class="micro">正文到此结束。本组未另收口播问题文字，可继续听录音中的提问。</p>'}`;
}
function scriptSources(id){
 const book=SCRIPT_BOOK[id];return `<p class="micro">正文取公开整理稿，口播问题据整理稿及原声转写；人名与断句以录音为准。${external('文字整理来源',book.source)}${book.related.length?' · '+external('口播问题对照来源',book.related[0]):''}</p>`;
}
function transcriptInline(id,sec='full'){
 const k=scriptIdFor(id);if(!k)return '';
 const rec=SCRIPT_BOOK[k],g=/^L[1-7]$/.test(sec)?Number(sec.slice(1))-1:null;
 const nums=g===null?range(0,6):[g];
 return `<details class="paneldetails listening-inline"><summary>展开听力原稿 · ${g===null?'全套 7 组':'Q'+rec.groups[g].lo+'–'+rec.groups[g].hi}（无需交卷）</summary><div><div class="toolbar">${glossSwitch()} ${link('去独立原稿页','#t/'+k+(g===null?'':'/L'+(g+1)),'')}</div>${nums.map(i=>`<section class="inline-group"><h3>${partLabel(i)} · Q${rec.groups[i].lo}–${rec.groups[i].hi}</h3>${manuscriptGroup(k,i)}</section>`).join('')}${scriptSources(k)}</div></details>`;
}
handlers['script-scroll']=v=>document.getElementById('script-block-'+v)?.scrollIntoView({block:'start'});
views.t=(requested,part)=>{
 const id=scriptIdFor(requested)||scriptDefault,book=SCRIPT_BOOK[id];
 const ix=/^L[1-7]$/.test(part||'')?Number(part.slice(1))-1:null;
 const timed=P[id]?.groups?.[ix]?.clip;
 const audio=timed||BOOK[id].files.audio.local;
 const indexes=ix===null?range(0,6):[ix];
 const srcNote=ix===null?'整套录音。下面的目录只跳转文字，录音继续播放。':timed?'本组原声，包含材料和随后读出的问题。':'本卷提供整轨录音；当前仅展示所选组的文字。';
 const shared=window.SHARED_AUDIO[id.slice(0,7)];
 return title('听力原稿','选卷后直接读英文；播放、暂停和回听都不影响答题记录。','LISTENING / TRANSCRIPTS')+`<section id="script-top" class="panel"><div class="row spread"><label><b>选择录音</b> <select aria-label="选择录音" data-nav="t/">${scriptIds.map(k=>`<option value="${esc(k)}" ${k===id?'selected':''}>${esc(trackLabel(k))}</option>`).join('')}</select></label><span class="tag">${scriptIds.length} 份原稿</span></div><p class="micro">${esc(srcNote)}${shared?' 本期几个套号共用这份录音，听力题面请看第一套。':''}</p>${player(audio)}<div class="actions">${glossSwitch()} ${P[id]?.q?.[1]?link('去盲听作答','#practice/'+id+'/full','btn'):''} ${link('原卷与解析','#book/'+id,'')}</div></section><div class="subhead"><h2>${esc(trackLabel(id))}</h2><small>${ix===null?'全套原文直接展开':partLabel(ix)}</small></div>${ix===null?`<div class="segs" aria-label="本卷原稿目录">${indexes.map(i=>act('Q'+book.groups[i].lo+'–'+book.groups[i].hi,'script-scroll',String(i))).join('')}</div>`:link('展开本卷所有原文','#t/'+id,'btn')}<div class="stack script-sections">${indexes.map(i=>{const g=book.groups[i];return `<article class="panel script-block" id="script-block-${i}"><div class="row spread"><h2>${partLabel(i)}</h2><span class="numtag">Q${g.lo}–${g.hi}</span></div>${ix===null&&P[id]?.groups?.[i]?.clip?`<div class="actions">${link('只播放并阅读这一组','#t/'+id+'/L'+(i+1),'btn')}</div>`:''}${manuscriptGroup(id,i)}</article>`;}).join('')}</div>${scriptSources(id)}`;
};
