/* Course attribution remains separate from the study room's original methods and tests. */
'use strict';
const strategyTypes=[...typeOrder,'timing'];
const oldTipSections={0:'translate',1:'write',2:'dialogue',3:'close',4:'timing'};
function guideSteps(g){return `<ol class="strategy-steps">${g.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>`;}
function quickGuide(type){
 const g=GUIDE[type];
 return `<details class="quick-guide paneldetails"><summary><span>这类题怎么做？</span> <span class="micro">${esc(g.time)} · ${g.rules.length} 个要点</span></summary><div><p>${esc(g.intro)}</p>${guideSteps(g)}${link('例题、易错点和自测 →','#s/'+type,'')}</div></details>`;
}
function ruleCard(rule,i,type){
 const [name,how,cue,trap,url]=rule,key=`method-${type}-${i}`;
 return `<article class="card method-card"><div class="row spread"><span class="method-num">${String(i+1).padStart(2,'0')}</span><a href="${esc(url)}" class="quiet-link">练对应真题 →</a></div><h3>${esc(name)}</h3><p>${esc(how)}</p><div class="example-line">${gloss(cue,4)}</div><p class="method-trap"><b>易错</b>　${esc(trap)}</p>${tick(key,'已掌握')}</article>`;
}
function methodQuiz(type){
 const [text,answers]=GUIDE[type].check;
 return `<section class="panel check-card" data-check="${type}"><div class="eyebrow">30 秒自测 · 本站编写</div><h3>${esc(text)}</h3><div class="micro-answers">${answers.map((v,i)=>act(String.fromCharCode(65+i)+'. '+v,'test-method',type+':'+i)).join('')}</div><div role="status" class="micro-result"></div></section>`;
}
handlers['test-method']=(id,b)=>{
 const [k,v]=id.split(':'),area=b.closest('.check-card'),[,,correct,why]=GUIDE[k].check;
 const right=+v===correct;$$('button',area).forEach(x=>{x.classList.remove('try-again','is-good');x.setAttribute('aria-pressed',String(x===b));});
 b.classList.add(right?'is-good':'try-again');
 $('.micro-result',area).innerHTML=`<div class="feedback ${right?'':'bad'}"><strong>${right?'答对了':'再检查一下题干'} · ${String.fromCharCode(65+correct)}</strong>　${esc(why)}</div>`;
 if(right){S.ticks['check-'+k]=true;save();}
};
function strategyScreen(section){
 const type=strategyTypes.includes(section)?section:oldTipSections[section]||'translate';const g=GUIDE[type];
 const links=strategyTypes.map(k=>`<a class="strategy-tab" href="#s/${k}" aria-current="${k===type}">${esc(GUIDE[k].name)} <small>${GUIDE[k].rules.length}</small></a>`).join('');
 const total=strategyTypes.reduce((n,k)=>n+GUIDE[k].rules.length,0);
 const vlinks=g.videos.map(i=>tipCard(VIDEO_NOTES[i],i)).join('');
 const intro=`<section class="strategy-intro"><div class="row spread"><div><span class="eyebrow">${g.weight} · ${esc(g.time)}</span><h2>${g.name}</h2></div>${link(type==='timing'?'考场速查':'直接练这类题 →',type==='timing'?'#guide':unitDefault(type).href,'btn primary')}</div><p>${esc(g.intro)}</p>${guideSteps(g)}</section>`;
 return `<div class="row spread strategy-title"><h1>应试技巧</h1><span class="micro">${total} 个要点 · 9 道自测</span></div><div class="strategy-tabs" aria-label="按题型查技巧">${links}</div>${intro}
 <div class="subhead"><h2>做法和易错点</h2>${glossSwitch()}</div><div class="method-grid">${g.rules.map((r,i)=>ruleCard(r,i,type)).join('')}</div>
 ${methodQuiz(type)}<section class="video-strip"><div class="subhead"><h2>刘晓艳 · 相关课堂笔记</h2><span class="micro">原讲解时间点可选看</span></div><div class="tips-grid">${vlinks}</div></section>
 <div class="actions">${link('返回分题练习','#home','btn')}${link('查看 10 个视频的笔记','#s/videos','btn')}</div>
 ${detail('题型、时间与笔记来源',`<p>题型占比和净答题时间按${external('教育考试院 CET6 笔试结构','https://cet.neea.edu.cn/html1/folder/16113/1586-1.htm')}。各组练习配速是建议，考试时听从监考指令。</p><p>本站编写上方操作、例句、易错分析和自测。课堂笔记单独标注，选自 10 个不同的 B 站投稿，多个分 P 只计一次。课程视频需联网，练题和读笔记都可以留在本页完成。</p>`)}`;
}
const videoListView=views.s;
views.s=section=>section==='videos'?videoListView('all'):strategyScreen(section);
handlers['question-tip']=(key,button)=>{
 const [id,text]=key.split(':'),n=Number(text),kind=typeForSec(groupFor(id,n));
 const g=GUIDE[kind],box=button.nextElementSibling;
 if(!box.hidden){box.hidden=true;button.textContent='看这题的做法';return;}
 const rule=g.rules.find(r=>r[4].endsWith('/'+id+'/'+groupFor(id,n)+'/'+n));
 box.innerHTML=rule?`<h4>${esc(rule[0])}</h4><p>${esc(rule[1])}</p><div class="example-line">${gloss(rule[2],3)}</div><p><b>易错：</b>${esc(rule[3])}</p>`:`<p><b>${esc(g.name)}</b>　${esc(g.intro)}</p>${guideSteps(g)}`;
 box.innerHTML+=link('更多'+g.name+'方法','#s/'+kind,'micro');box.hidden=false;button.textContent='收起做法';
};
