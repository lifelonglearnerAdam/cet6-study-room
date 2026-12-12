/* A dated queue refers to unit keys, never a second copy of answers or drafts. */
'use strict';
(() => {
  const all = Object.values(units).flat();
  const byKey = new Map(all.map(u => [u.key, u]));
  const minutes = { dialogue:5, passage:5, talk:5, close:10, cloze:10, match:15, write:20, translate:20 };
  const intervals = [1, 3, 7, 14, 30];
  const history = S.pref.reviews ||= {};
  function day(date = new Date()) {
    return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  }
  function errors(u) {
    if (!u.graded) return 0;
    const [a,b] = SEC[u.section];
    return range(a,b).filter(n => {
      const entry = S.errors[`${u.id}:${n}`];
      return entry && !entry.resolved;
    }).length;
  }
  function describe(u, today) {
    const record = history[u.key];
    const state = unitState(u);
    const wrong = errors(u);
    if (record && record.due <= today) return [0, '到期复习'];
    if (wrong && !record) return [1, `${wrong} 道错题`];
    if (state === '有草稿' || state === '作答中') return [2, state];
    if (record) return [6, '已排复习'];
    if (state) return [5, state];
    return [u.section.startsWith('L') && !u.graded ? 4 : 3, '新练习'];
  }
  function build(budget, offset = 0) {
    const today = day();
    const done = all.filter(u => history[u.key]?.last === today);
    const list = all.map((u,i) => ({u, priority:describe(u,today)[0], i}))
      .filter(({u,priority}) => priority < 6 && !done.includes(u))
      .sort((a,b) => a.priority - b.priority || a.i - b.i);
    const selected = done.map(u => u.key);
    const counts = {};
    let left = budget;
    for (const u of done) left -= minutes[u.type];
    while (left >= 5) {
      const fits = list.filter(({u}) => minutes[u.type] <= left && !selected.includes(u.key));
      if (!fits.length) break;
      const best = fits[0].priority;
      const top = fits.filter(x => x.priority === best);
      const least = Math.min(...top.map(({u}) => counts[u.type] || 0));
      const choices = top.filter(({u}) => (counts[u.type] || 0) === least);
      const types = [...new Set(choices.map(x => x.u.type))];
      const type = types[(today + offset + selected.length) % types.length];
      const group = choices.filter(x => x.u.type === type);
      const {u} = group[offset % group.length];
      selected.push(u.key);
      counts[type] = (counts[type] || 0) + 1;
      left -= minutes[type];
    }
    S.pref.queue = {today, budget, offset, selected};
    save();
    return S.pref.queue;
  }
  function queue() {
    const q = S.pref.queue;
    const budget = [15,30,60].includes(q?.budget) ? q.budget : 30;
    if (q?.today === day() && Array.isArray(q.selected) && q.selected.every(k => byKey.has(k))) return q;
    return build(budget);
  }
  const done = u => history[u.key]?.last === day();
  const next = q => q.selected.map(k => byKey.get(k)).find(u => !done(u));
  function diagnosis() {
    const rows = typeOrder.map(type => {
      let total=0, right=0, checked=0, drafts=0, open=0;
      const reasons = new Map();
      for (const u of units[type]) {
        if (!u.graded) {
          if (S.ticks['manual-'+u.key]) checked++;
          else if (unitState(u)==='有草稿') drafts++;
          continue;
        }
        const [first,last] = SEC[u.section];
        if (S.graded[u.key]) checked++;
        for (const n of range(first,last)) {
          const key = answerKey(u.id,n,u.section);
          if (S.graded[u.key]) {
            total++;
            if (S.answers[key]===P[u.id].q[n].a) right++;
          }
          const error=S.errors[u.id+':'+n];
          if (error && !error.resolved) {
            open++;
            const reason=error.reason||'未标记';
            reasons.set(reason,(reasons.get(reason)||0)+1);
          }
        }
      }
      const top=[...reasons].sort((a,b)=>b[1]-a[1])[0];
      const score=total?`${right}/${total} · ${Math.round(100*right/total)}%`:drafts?`${drafts} 篇有草稿`:['translate','write'].includes(type)?'自主核对':'暂无判分';
      return `<li><a href="${esc(unitDefault(type).href)}"><strong>${esc(GUIDE[type].name)}</strong>
        <small>${checked}/${units[type].length} 组已核对 · ${score}</small></a>
        ${top?link(`${open} 道待复盘 · ${top[0]}`,'#errors/'+(type==='close'?'reading':type),'micro'):''}</li>`;
    });
    return `<details class="paneldetails" id="diagnosis"><summary>各题型进度与常见错因</summary>
      <p class="micro">正确率只计已判分的分组练习，空题计错。整套盲听和错题回做不重复计分。写作、翻译和听读只计自查进度。</p>
      <ol class="day-list">${rows.join('')}</ol></details>`;
  }
  views.daily = () => {
    const q = queue();
    const list = q.selected.map(k => byKey.get(k));
    const finished = list.filter(done);
    const due = all.filter(u => history[u.key]?.due <= q.today).length;
    const todo = next(q);
    const errorsLeft = Object.values(S.errors).filter(e => e && !e.resolved).length;
    return `<section class="day-banner"><div><small>今日练习 · ${new Date().toLocaleDateString('zh-CN')}</small>
      <h1>${todo ? '今天从这里继续' : '今天的练习已完成'}</h1>
      <p>${finished.length} / ${list.length} 组完成 · ${due} 组到期 · ${errorsLeft} 道错题待复盘</p>
      <progress max="${list.length || 1}" value="${finished.length}"></progress></div>
      <div class="day-options"><span>预计练习时长</span><div>${[15,30,60].map(n =>
        `<button data-act="daily-time" data-v="${n}" aria-pressed="${q.budget === n}">${n} 分</button>`).join('')}</div>
      ${todo ? link('继续 · '+GUIDE[todo.type].name+' →',todo.href,'btn') : link('去错题本','#errors','btn')}</div></section>
      ${diagnosis()}
      <div class="day-tools"><h2>练习顺序</h2>${act('换一组未完成的练习','daily-shuffle')}</div>
      <ol class="day-list">${list.map((u,i) => `<li><b>${done(u)?'✓':String(i+1).padStart(2,'0')}</b>
        <a href="${esc(u.href)}"><small>${esc(GUIDE[u.type].name)} · 约 ${minutes[u.type]} 分钟 · ${done(u)?'下次复习 '+new Date(history[u.key].due*86400000).toISOString().slice(5,10):esc(describe(u,q.today)[1])}</small>
        <strong>${esc(shortLabel(u))}</strong></a><span>${done(u)?'已完成':'→'}</span></li>`).join('')}</ol>
      <p class="micro">优先安排到期练习、错题和未写完的草稿。每组练完后自己评估掌握情况，复习间隔依次为 1、3、7、14、30 天。选择“还需练”会回到 1 天。进度只在此浏览器保存。</p>`;
  };
  handlers['daily-time'] = value => { build(Number(value)); render(); };
  handlers['daily-shuffle'] = () => { const q = queue(); build(q.budget,q.offset+1); render(); };
  handlers['daily-rate'] = value => {
    if (!currentUnit || done(currentUnit)) return;
    const key = currentUnit.key;
    const level = value === 'again' || errors(currentUnit) ? 0 : Math.min(4,(history[key]?.level ?? -1)+1);
    history[key] = {last:day(), due:day()+intervals[level], level};
    save();
    const target = next(queue());
    if (target) showUnit(target); else location.hash = '#daily';
    notice(`已记下，${intervals[level]} 天后复习`);
  };
  window.dailyControls = u => {
    const q = S.pref.queue;
    const index = q?.today === day() && Array.isArray(q.selected) ? q.selected.indexOf(u.key) : -1;
    if (index < 0) return '';
    return `<aside class="day-tools day-rate"><a href="#daily">← 今日练习 ${index+1} / ${q.selected.length}</a>
      ${done(u) ? '<span>今日已完成</span>' : `<div>${act('还需练','daily-rate','again')} ${act('已掌握 · 下一组','daily-rate','ok','primary')}</div>`}</aside>`;
  };
})();
