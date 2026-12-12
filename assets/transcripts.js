'use strict';
const SCRIPT_BOOK=window.LISTENING_SCRIPTS;
const scriptIds=Object.keys(SCRIPT_BOOK).sort().reverse();
const scriptDefault='2026-06-2';
const trackLabel=id=>window.SHARED_AUDIO[id.slice(0,7)] ? `${id.slice(0,7)} · 本期共用录音` : paperName(id);
const partLabel=i=>i<2?`A · 长对话 ${i+1}`:i<4?`B · 听力篇章 ${i-1}`:`C · 讲话与讲座 ${i-3}`;
function scriptIdFor(id){
 if(SCRIPT_BOOK[id])return id;
 const ym=BOOK[id]?.ym;
 return ym&&window.SHARED_AUDIO[ym]&&SCRIPT_BOOK[ym+'-2']?ym+'-2':null;
}
function groupClip(id,i){
 const existing=P[id]?.groups?.[i]?.clip;
 if(existing)return existing;
 const [start,end]=AUDIO_CUES[id][i];
 return `${BOOK[id].files.audio.local}#t=${start},${end}`;
}
// The hosted player also handles fallback source offsets. Add equivalent replay and
// bounds to local files that use a media fragment rather than a separate MP3.
function fileBounds(a){
 const m=/#t=([\d.]+),([\d.]+)$/.exec(a.getAttribute('src')||'');
 return m?[Number(m[1]),Number(m[2])]:[0,a.duration];
}
for(const name of ['loadedmetadata','play','seeking','timeupdate'])main.addEventListener(name,e=>{
 const a=e.target;
 if(!(a instanceof HTMLAudioElement)||window.CET6_WEB||!a.readyState)return;
 const [start,end]=fileBounds(a);if(!start)return;
 if(name==='loadedmetadata'||(name==='play'&&(a.currentTime<start-.15||a.currentTime>=end-.1)))a.currentTime=start;
 if(name==='seeking'&&a.currentTime<start-.2)a.currentTime=start;
 if(name==='seeking'&&a.currentTime>end+.2)a.currentTime=end;
 if(name==='timeupdate'&&!a.paused&&a.currentTime>=end-.05)a.pause();
},true);
handlers['replay-file']=()=>{const a=$('#study-audio');if(!a)return;a.currentTime=fileBounds(a)[0];a.play().catch(()=>notice('请点音频播放键。'));};
function manuscriptGroup(id,i){
 const book=SCRIPT_BOOK[id],group=book.groups[i];
 const rows=P[id]?.groups?.[i]?.script||group.script;
 const questions=range(group.lo,group.hi).map(n=>{
  const prompt=book.questions[n]||P[id]?.q[n]?.q||'';
  return prompt?`<p><b>Q${n}.</b> <span lang="en">${esc(prompt)}</span></p>`:'';
 }).join('');
 return `<div class="script-text en" lang="en">${rows.map(([who,s])=>`<p class="script-line">${who?`<b class="speaker" aria-label="${who==='W'?'女声':'男声'}">${esc(who)}</b> `:''}${gloss(s,6)}</p>`).join('')}</div>${detail(`口播问题 · Q${group.lo}–${group.hi}`,questions)}`;
}
function scriptSources(id){
 const book=SCRIPT_BOOK[id];return `<p class="micro">正文取公开整理稿，口播问题据整理稿及原声转写；人名与断句以录音为准。${external('文字整理来源',book.source)}${book.related.length?' · '+external('口播问题对照来源',book.related[0]):''}</p>`;
}
function transcriptInline(id,sec='full'){
 const k=scriptIdFor(id);if(!k)return '';
 const rec=SCRIPT_BOOK[k],g=/^L[1-7]$/.test(sec)?Number(sec.slice(1))-1:null;
 const nums=g===null?range(0,6):[g];
 const content=i=>`<section class="inline-group"><h3>${partLabel(i)} · Q${rec.groups[i].lo}–${rec.groups[i].hi} · ${esc(LISTENING_TOPICS[k][i])}</h3>${manuscriptGroup(k,i)}</section>`;
 return `<details class="paneldetails listening-inline"><summary>展开听力原稿 · ${g===null?'全套 7 组':'Q'+rec.groups[g].lo+'–'+rec.groups[g].hi}（无需交卷）</summary><div><div class="toolbar">${glossSwitch()}</div>${nums.map(i=>g===null?detail(partLabel(i)+' · '+LISTENING_TOPICS[k][i],content(i),i===0):content(i)).join('')}${detail('核对文字来源',scriptSources(k))}</div></details>`;
}
views.t=(requested,part)=>{
 const id=scriptIdFor(requested)||scriptDefault,rec=SCRIPT_BOOK[id];
 const i=/^L[1-7]$/.test(part||'')?Number(part.slice(1))-1:0;
 const g=rec.groups[i];
 const recording=scriptIds.map(k=>[k,trackLabel(k)]);
 const choices=rec.groups.map((v,j)=>['L'+(j+1),`${partLabel(j)} · ${LISTENING_TOPICS[id][j]}`]);
 const role=hasListen(id)?'practice':'listen';
 return `<div class="row spread strategy-title"><h1>听力原稿</h1><span class="micro">41 份录音 · 287 组</span></div>
 <section id="script-top" class="panel"><div class="recording-controls"><label>录音<select aria-label="选择录音" data-nav="t/">${recording.map(([k,v])=>`<option value="${k}" ${id===k?'selected':''}>${esc(v)}</option>`).join('')}</select></label><label>题组<select aria-label="选择题组" data-nav="t/${id}/">${choices.map(([k,v])=>`<option value="${k}" ${part===k?'selected':''}>${esc(v)}</option>`).join('')}</select></label></div>
 ${player(groupClip(id,i))}<div class="row spread">${glossSwitch()} ${link(hasListen(id)?'练这一组 →':'听读自测 →',`#${role}/${id}/L${i+1}`,'btn')}</div></section>
 <article class="panel script-block"><div class="row spread"><h2>${esc(LISTENING_TOPICS[id][i])}</h2><span class="numtag">Q${g.lo}–${g.hi}</span></div>${manuscriptGroup(id,i)}</article>
 <div class="actions spread">${i>0?link('← 上一组',`#t/${id}/L${i}`,'btn'):''}${i<6?link('下一组 →',`#t/${id}/L${i+2}`,'btn primary'):''}${link('原卷与解析','#book/'+id,'micro')}</div>${detail('本组文字来源',scriptSources(id))}`;
};
