/* Public site only. Audio stays with its publisher; learner data stays in the browser. */
'use strict';
window.CET6_WEB = {
  player(src, blind) {
    const u = new URL(src);
    const match = /^#t=([\d.]+),([\d.]+)$/.exec(u.hash);
    const start = match ? Number(match[1]) : 0;
    const end = match ? Number(match[2]) : 0;
    u.hash = '';
    const source = u.href;
    const alt = window.CET6_AUDIO_BACKUPS[source];
    const fragment = match ? `本组 ${formatTime(end-start)} · 到末尾自动暂停` : '完整录音 · 点播放开始';
    return `<div class="web-audio">
      <audio id="study-audio" controls playsinline preload="none"
        aria-label="${blind ? '整套听力' : '真题听力'}" src="${esc(src)}"
        data-main="${esc(source)}" data-start="${start}" data-end="${end}"
        data-base-start="${start}" data-base-end="${end}"></audio>
      <p class="micro audio-info" role="status">${fragment}</p>
      <div class="actions tight">
        ${blind ? '' : act('↶ 回听 5 秒','rewind') + (match ? act('重播本组','web-replay') : '') + `<label>语速 ${select('speed',[[0.85,'0.85×'],[1,'1×'],[1.15,'1.15×']],1)}</label>`}
        ${alt ? act('切换播放源','web-switch') : ''}
        <details class="alt-audio"><summary class="micro">播放帮助</summary><p class="micro">如果未出声，请检查音量或切换播放源。${external('单独打开音频',src,'micro')}</p></details>
      </div></div>`;
  }
};

function audioNode() { return document.querySelector('#study-audio'); }
function sayAudio(a, text) {
  const label = a.closest('.web-audio')?.querySelector('.audio-info');
  if (label) label.textContent = text;
}
function seekAudio(a, t) { try { a.currentTime = t; } catch {} }
function playAudio(a) {
  a.play().catch(() => sayAudio(a, '请点播放器的播放键；也可直接打开录音。'));
}
handlers.rewind = () => {
  const a = audioNode();
  if (a && a.readyState) seekAudio(a,Math.max(+a.dataset.start,a.currentTime-5));
};
handlers['web-replay'] = () => {
  const a = audioNode();
  if (!a) return;
  seekAudio(a,+a.dataset.start);
  playAudio(a);
};
handlers['web-switch'] = () => {
  const a = audioNode();
  if (!a) return;
  const source = a.dataset.main, alt = window.CET6_AUDIO_BACKUPS[source];
  if (!alt) return;
  const backup = a.dataset.backup !== 'yes';
  const offset = backup ? alt.offset : 0;
  const start = +a.dataset.baseStart, end = +a.dataset.baseEnd;
  a.dataset.backup = backup ? 'yes' : 'no';
  a.dataset.start = end ? String(start + offset) : '0';
  a.dataset.end = end ? String(end + offset) : '0';
  a.src = (backup ? alt.url : source) + (end ? `#t=${a.dataset.start},${a.dataset.end}` : '');
  a.load();
  if($('#speed'))a.playbackRate=Number($('#speed').value);
  sayAudio(a, backup ? '已切到备用录音源。' : '已切回首选录音源。');
  playAudio(a);
};
for (const event of ['loadedmetadata','play','seeking','timeupdate','error']) {
  main.addEventListener(event, e => {
    const a = e.target;
    if (!(a instanceof HTMLAudioElement) || !a.hasAttribute('data-start')) return;
    const start = +a.dataset.start, end = +a.dataset.end;
    if (event === 'error') {
      sayAudio(a,'录音暂时无法载入。检查网络，再试备用源或直接打开录音。');
      return;
    }
    if (!end || a.readyState < 1) return;
    if (event === 'loadedmetadata') seekAudio(a,start);
    if (event === 'play' && (a.currentTime < start-.15 || a.currentTime >= end-.1)) seekAudio(a,start);
    if (event === 'seeking' && a.currentTime < start-.2) seekAudio(a,start);
    if (event === 'seeking' && a.currentTime > end+.2) seekAudio(a,end);
    if (event === 'timeupdate' && !a.paused && a.currentTime >= end-.05) a.pause();
  },true);
}

if ('serviceWorker' in navigator && window.isSecureContext) {
  window.addEventListener('load', () => {
    if(navigator.serviceWorker.controller){
      navigator.serviceWorker.addEventListener('controllerchange',()=>{
        const badge=document.getElementById('offline-info');
        if(!badge || document.getElementById('refresh-study'))return;
        const button=document.createElement('button');button.id='refresh-study';button.textContent='新版资料已就绪 · 刷新';
        button.onclick=()=>location.reload();badge.after(button);notice('有新版资料。草稿已保存，可在页脚刷新。');
      },{once:true});
    }
    navigator.serviceWorker.register('./sw.js').then(() => navigator.serviceWorker.ready).then(() => {
      const badge = document.getElementById('offline-info');
      if (badge) badge.textContent = '文字练习已可离线打开 · 听力与 PDF 需联网';
    }).catch(() => {});
  });
}
