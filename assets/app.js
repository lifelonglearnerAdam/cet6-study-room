'use strict';
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const esc = (s='') => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link = (label, url, cls='btn quiet') => `<a class="${cls}" href="${esc(url)}">${esc(label)}</a>`;
const external = (label,url,cls='') => `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`;
const act = (label,name,value='',cls='') => `<button type="button" class="${cls}" data-act="${esc(name)}" data-v="${esc(value)}">${esc(label)}</button>`;
const detail = (name,html,open=false) => `<details class="paneldetails" ${open?'open':''}><summary>${esc(name)}</summary><div>${html}</div></details>`;
const title = (title,sub,eyebrow) => `<div class="pagehead"><div class="eyebrow">${esc(eyebrow)}</div><h1>${esc(title)}</h1><p>${esc(sub)}</p></div>`;
const crumb = (items) => `<div class="crumb">${items.map(([name,url])=>url?link(name,url,''):esc(name)).join(' <span aria-hidden="true">/</span> ')}</div>`;
const select = (id, opts, val) => `<select id="${id}">${opts.map(([key,label])=>`<option value="${esc(key)}" ${String(val)===String(key)?'selected':''}>${esc(label)}</option>`).join('')}</select>`;
const wc = text => (text.match(/[A-Za-z]+(?:[’'\-][A-Za-z]+)*|\b\d+(?:[.,]\d+)*\b/g)||[]).length;
const keyName='cet6-study-room.pages.v1';
const S = {draft:{},ticks:{},answers:{},graded:{},errors:{},saved:{},shown:{},pref:{}};
let canStore=true, storageAlerted=false, noticeTimer, renderSide=null;
try{const d=JSON.parse(localStorage.getItem(keyName)||'{}');for(const k of Object.keys(S)) if(d?.[k] && typeof d[k]==='object'&&!Array.isArray(d[k])) S[k]=d[k];}catch{canStore=false;}
function notice(s){$('#toast').textContent=s;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('#toast').textContent='',3500);}
function save(){if(canStore){try{localStorage.setItem(keyName,JSON.stringify(S));}catch{canStore=false;}}if(!canStore&&!storageAlerted){storageAlerted=true;notice('当前浏览器不允许本地保存；关闭前可到错题本导出笔记。');}}
const tick=(id,text)=>`<label class="checkline"><input type="checkbox" data-tick="${esc(id)}" ${S.ticks[id]?'checked':''}><span class="strike">${esc(text)}</span></label>`;
function draft(id,label,placeholder='',lines=5){return `<label for="draft-${id}"><b>${esc(label)}</b></label><textarea lang="en" spellcheck="false" id="draft-${id}" data-draft="${id}" rows="${lines}" placeholder="${esc(placeholder)}">${esc(S.draft[id]||'')}</textarea><small class="muted"><span data-counter="${id}">${wc(S.draft[id]||'')}</span> 词 · ${canStore?'本机自动保存':'当前仅保留在此页面'}</small>`;}
const main=$('#content'), A=window.ARCHIVE||[], V=window.VOCAB||[], P=window.PAPERS||{};
const BOOK=Object.fromEntries(A.map(b=>[b.id,b]));
const setLabel=b=>b.id==='2020-07-2'?'单套卷':`第 ${b.set} 套`;
const paperName=id=>{const b=BOOK[id]; return b?`${b.ym.slice(0,4)} 年 ${Number(b.ym.slice(5))} 月 · ${setLabel(b)}`:id;};
const handlers={}, views={};
const formatTime=n=>`${String(Math.floor(n/60)).padStart(2,'0')}:${String(Math.floor(n%60)).padStart(2,'0')}`;
const wordMap=new Map(); V.forEach(w=>w.forms.forEach(f=>wordMap.set(f.toLowerCase(),w)));
const regexEscape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const wordPattern=new RegExp('\\b(?:'+[...wordMap.keys()].sort((a,b)=>b.length-a.length).map(regexEscape).join('|')+')\\b','gi');
function gloss(s,limit=12){let at=0,out='',n=0;const used=new Set();for(const m of s.matchAll(wordPattern)){if(n>=limit)break;const w=wordMap.get(m[0].toLowerCase());if(!w||used.has(w.word))continue;used.add(w.word);n++;out+=esc(s.slice(at,m.index))+`<span class="gl">${esc(m[0])}<small lang="zh-CN">〔${esc(w.zh)}〕</small></span>`;at=m.index+m[0].length;}return out+esc(s.slice(at));}
const glossSwitch=()=>`<label><input type="checkbox" data-gloss ${S.pref.gloss!==false?'checked':''}>难词旁注</label>`;
const showInfo=(id,label,html)=>`${act(S.shown[id]?'收起'+label:'显示'+label,'toggle-show',id)}<div data-show="${esc(id)}" ${S.shown[id]?'':'hidden'}>${html}</div>`;
let current=[],previous='';
function render(){current=(location.hash.slice(1)||'home').split('/');if(!views[current[0]])current=['home'];const slug=current[0];main.classList.toggle('nogloss',S.pref.gloss===false);renderSide=null;main.innerHTML=views[slug](...current.slice(1));$$('#nav a').forEach(a=>{if(a.hash==='#'+({book:'archive',retry:'errors',morning:'home',transread:'translation'}[slug]||slug))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});if(renderSide)renderSide();document.title=(main.querySelector('h1')?.textContent||'复习')+' · 六级临考自习室';}
function route(){if(previous!==location.hash){render();window.scrollTo(0,0);previous=location.hash;if(document.activeElement?.closest('#content'))main.focus({preventScroll:true});}}
handlers['toggle-show']=(id,el)=>{S.shown[id]=!S.shown[id];save();const div=el.nextElementSibling;div.hidden=!S.shown[id];el.textContent=el.textContent.replace(S.shown[id]?'显示':'收起',S.shown[id]?'收起':'显示');};
const plans=[
['试听','今天下午 · 依校内通知','去指定教学楼试音','带收音机、有线耳机和备用电池；确认楼、频率和左右耳。','#guide'],
['translate','今天 · 30 分钟','独立译一段农村电商','先写完，逐句查漏；从错句中挑一句关掉译文再写。','#translation/2026-06-2'],
['listen','今天 · 约 30 分钟','整套盲听一次','先连续听完 25 题；再定位长对话和讲座里没听懂的句子。','#practice/2026-06-2/full'],
['write','今晚 · 20 分钟','默写三类作文框架','每类默写一条衔接句；再给一个真题写立场和例子。','#writing'],
['phrases','今晚 · 12 分钟','中译英回忆短语','先盖住英文。优先传统文化、科技发展、经济民生。','#translation/phrases'],
['read','明早 · 8 分钟','朗读已练过的段落','读一段昨晚的范文和一段熟悉的仔细阅读。','#morning'],
['retry','明早 · 10 分钟','只回做错题','写出原文的定位词。做对后核对人物、范围和时间。','#errors'],
['pack','出门前 · 5 分钟','核对证件与文具','按准考证检查入场要求、到场时间和考场位置。','#guide'] ];
function planRows(list){return list.map(([id,time,name,desc,url])=>`<div class="planrow"><input type="checkbox" aria-label="${esc(name)}：标记完成" data-tick="plan-${id}" ${S.ticks['plan-'+id]?'checked':''}><div><span class="timeslot">${esc(time)}</span><b>${esc(name)}</b><small class="muted">${esc(desc)}</small></div>${link('去看 →',url,'')}</div>`).join('');}
views.home=()=>{const n=plans.filter(x=>S.ticks['plan-'+x[0]]).length;return `<section class="hero"><div><div class="eyebrow">FIELD NOTES &nbsp; / &nbsp; 2026.12</div><h1>先译一句，再对照。</h1><p>拿「农村电商」开头这句话热身：谁改变了什么？先独立写出主语和谓语，再看参考译法。</p><div class="actions">${link('开始 5 分钟翻译 →','#translation/quick','btn primary')}${link('读一套完整真题','#long/2026-06-2','btn quiet')}</div></div><div class="heroaside"><div class="eyebrow">六级笔试 · 12 月 12 日</div><strong>15:00</strong><div style="color:#ebeedc">至 17:25 · 周六下午</div><div class="rule"></div><small style="color:#e3e6d4">提前到楼，给安检留足时间；试音频率与入场要求按自己的考点通知。</small></div></section>
<div class="subhead"><h2>今天下午到明早</h2><div class="row"><small><span id="plan-count">${n}</span> / ${plans.length} 项完成</small><progress id="plan-progress" value="${n}" max="${plans.length}"></progress></div></div><div class="grid2"><section class="panel"><div class="eyebrow">12.11 &nbsp; / &nbsp; 今日下午与晚间</div>${planRows(plans.slice(0,5))}</section><div class="stack"><section class="panel"><div class="eyebrow">12.12 &nbsp; / &nbsp; 明日上午</div>${planRows(plans.slice(5))}</section><div class="now"><b>如果今晚只剩 20 分钟</b><br>10 分钟译前三句，5 分钟核对漏掉的信息，5 分钟关掉答案重写最不顺的一句。</div></div></div>
<div class="subhead"><h2>按薄弱项进入</h2><small>一次只开一个练习</small></div><div class="grid3">${[['01','翻译','20 段完整真题，逐句拆主干、核对漏译，再写一遍。','#translation'],['02','作文','三种议论框架、默写核对、七道给定首句真题和参考范文。','#writing'],['03','听力','七套整卷盲听；其中两套可分组精听。交卷后看证据和原文。','#practice']].map(([i,a,b,url])=>`<article class="card"><span class="numtag">${i}</span><h3>${a}</h3><p>${b}</p>${link('进入'+a+' →',url,'')}</article>`).join('')}</div>`;};
views.morning=()=>{const essay=window.ESSAYS[0];return title('晨读 8 分钟','第一遍读清停顿，第二遍盖住原文复述大意。只用昨晚练过的材料。','12.12 / WARM-UP')+`<div class="toolbar">${glossSwitch()} ${link('昨晚的作文草稿','#writing','')}</div><div class="grid2"><article class="panel"><h3>作文 · 准备一次课堂发言</h3><p class="micro">本页原创范文节选 · 对应 ${paperName(essay.id)}</p><p class="en" lang="en">${gloss(essay.paras[1])}</p></article><article class="panel"><h3>真题阅读 · 自律</h3><p class="micro">${paperName('2026-06-2')} · 仔细阅读第一篇第 3 段</p><p class="en" lang="en">${gloss(P['2026-06-2'].read[0][2])}</p></article></div><div class="actions">${link('下一项：已错的仔细阅读 →','#errors/reading','btn primary')}</div>`;};
views.guide=()=>title('考场速查','12 月 12 日下午 15:00—17:25。四个部分的净答题时间共 130 分钟，入场、收发材料等流程听从监考指令。','EXAM DAY / 现场')+`<div class="grid2"><section class="panel"><h2>进场前逐件确认</h2>${[['id','纸质准考证、有效身份证件；若准考证另列学生证等材料，一并带好'],['tools','透明笔袋：2B 铅笔、橡皮、黑色签字笔及备用笔芯'],['radio','按本校要求带收音机、有线耳机和备用电池'],['route','核对楼栋、座位和入场截止时间，给安检留足时间'],['phone','尽量把手机、手表、书包等留在宿舍；智能眼镜、智能手表（含手环）禁止带入考点'],['glasses','戴普通眼镜的考生按考点指示配合安检；尽量少带金属饰品']].map(([k,v])=>tick('bag-'+k,v)).join('')}<p class="micro">证件、安检和设备要求请核对自己的准考证及考点通知。</p><div class="now"><b>12 月 11 日试音</b><br>出发前核对本校具体安排，记下测试时段和频率。不要把其他学校的时间当成本校安排。</div><label for="radio-note">我的试音时间、地点、频率</label><input id="radio-note" data-draft="radio" type="text" value="${esc(S.draft.radio||'')}" placeholder="按学校公告填写" style="width:100%"></section>
<section class="panel"><h2>题型与分值比例</h2><table class="tabular"><thead><tr><th>部分</th><th>时间</th><th>占比</th></tr></thead><tbody>${[['写作','30 分','15%'],['听力：长对话 / 篇章 / 讲座等','30 分','8% / 7% / 20%'],['阅读：选词 / 匹配 / 仔细','40 分','5% / 10% / 20%'],['汉译英段落','30 分','15%']].map(row=>`<tr>${row.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table><p class="micro">按考试院 CET6 笔试题型表。练习正确率只用来找薄弱项，不换算成 710 分制成绩。</p>${external('考试院笔试结构','https://cet.neea.edu.cn/html1/folder/16113/1586-1.htm')} · ${external('本次考试安排','https://cet.neea.edu.cn/html1/report/2609/1-1.htm')}</section></div>
<div class="subhead"><h2>建议分配</h2>${act('打印速查页','print')}</div><div class="grid2">${[['写作 · 5 + 20 + 5','先抄准题目指定的首句，列立场和一个具体例子；写完留 5 分钟查单复数、拼写、时态。题面为 150–200 词时可把个人目标放在 160–180 词。'],['听力 · 30 分钟','在允许翻阅听力选项后，利用录音中的说明和间隙看主体、动词及数字。边听边填涂答题卡 1。听力结束即收卡，没有额外誊涂时间。'],['阅读 · 20 + 15 + 5','建议先仔细阅读 20 分钟，再长篇匹配 15 分钟，最后选词 5 分钟。仔细阅读先找证据，核对主体、程度、否定词；段落匹配允许重复用同一段。'],['翻译 · 4 + 21 + 5','圈出人名、数字、时间和并列动作，标每句主谓。逐句译出，长句可拆。末尾查时间关系、主谓一致、被动语态与漏译。卡住的词先用会写的短语解释。']].map(([t,s])=>`<article class="card"><h3>${t}</h3><p>${s}</p></article>`).join('')}</div>`;
handlers.print=()=>window.print();
const timer=S.pref.timer||{left:300,end:0,total:300};
function keepTimer(){S.pref.timer=timer;save();paintTimer();}
function paintTimer(){const n=timer.end?Math.max(0,Math.ceil((timer.end-Date.now())/1000)):timer.left;if(timer.end&&n===0){timer.end=0;timer.left=0;keepTimer();notice('时间到。写完手上这句，再决定是否继续。');return;}$('#clock').textContent=formatTime(n);$('#clock-set').classList.toggle('timerfin',n===0);$('#clock-go').textContent=timer.end?'暂停':n===0?'再来一轮':n<timer.total?'继续':'开始计时';}
$('#clock-set').onclick=()=>{const el=$('#clock-panel');el.hidden=!el.hidden;$('#clock-set').setAttribute('aria-expanded',String(!el.hidden));};
$('#clock-go').onclick=()=>{if(timer.end){timer.left=Math.max(0,Math.ceil((timer.end-Date.now())/1000));timer.end=0;}else{if(!timer.left)timer.left=timer.total;timer.end=Date.now()+timer.left*1000;}keepTimer();};
function setTimer(n){timer.total=n*60;timer.left=n*60;timer.end=0;$('#minutes').value=n;keepTimer();}
$('#minutes').value=timer.total/60;$('#minutes').onchange=e=>setTimer(+e.target.value);$('#clock-reset').onclick=()=>setTimer(+$('#minutes').value||5);setInterval(paintTimer,400);paintTimer();
main.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b&&handlers[b.dataset.act])handlers[b.dataset.act](b.dataset.v,b);});
main.addEventListener('input',e=>{const id=e.target.dataset.draft;if(id){S.draft[id]=e.target.value;const c=$(`[data-counter="${id}"]`);if(c)c.textContent=wc(e.target.value);save();}});
main.addEventListener('change',e=>{const b=e.target;if(b.dataset.tick){S.ticks[b.dataset.tick]=b.checked;save();if($('#plan-count')){const n=plans.filter(x=>S.ticks['plan-'+x[0]]).length;$('#plan-count').textContent=n;$('#plan-progress').value=n;}}if(b.hasAttribute('data-gloss')){S.pref.gloss=b.checked;main.classList.toggle('nogloss',!b.checked);save();}if(b.dataset.nav)location.hash=b.dataset.nav+b.value;});
window.addEventListener('hashchange',route);document.addEventListener('DOMContentLoaded',()=>{previous=location.hash;render();if(!canStore)save();});
