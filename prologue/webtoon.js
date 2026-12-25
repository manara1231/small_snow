// 프롤로그 웹툰 버전: scenes.js 의 대본을 세로 띠로 그립니다. 고칠 일은 거의 없습니다.
{
  const data = window.PROLOGUE;
  const strip = document.getElementById('strip');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function lineHtml(l) {
    const who = l.who ? `<span class="who">${esc(l.who)}</span>` : '';
    const t = esc(l.text);
    switch (l.kind) {
      case 'caption': return `<p class="caption">${t}</p>`;
      case 'narration': return `<p class="narration">${t}</p>`;
      case 'echo': return `<p class="echo">“${t}”</p>`;
      case 'think': return `<div class="think"><span class="txt">(${t})</span></div>`;
      case 'sound': {
        const far = /아이|아빠|엄마|행인|멀리/.test(l.who || '') ? ' far' : '';
        return `<div class="sound${far}">${who}<span class="txt">『${t.trim()}』</span></div>`;
      }
      case 'say': {
        const me = l.who === '소설' ? ' me' : '';
        return `<div class="say${me}">${who}<span class="txt">${t}</span></div>`;
      }
      case 'pause': return '';               // 비주얼노벨에서 글 없이 그림만 보여 주는 자리
      default: return `<p class="narration">${t}</p>`;
    }
  }

  if (!data || !Array.isArray(data.scenes)) {
    strip.innerHTML = '<p class="loading">대본(scenes.js)을 읽지 못했습니다. 쉼표나 따옴표가 빠지지 않았는지 확인해 주세요.</p>';
  } else {
    document.getElementById('bookTitle').textContent = data.title || '프롤로그';
    strip.innerHTML = data.scenes.map((s, i) => {
      if (s.rest) return `<section class="scene rest" id="scene-${i + 1}"><div class="lines">${(s.lines || []).map(lineHtml).join('')}</div></section>`;
      if (s.dark) return `<section class="scene dark" id="scene-${i + 1}"><div class="lines">${(s.lines || []).map(lineHtml).join('')}</div></section>`;
      const pic = s.image
        ? `<img class="panel" src="${esc(s.image)}" alt="${esc(s.alt || '')}" loading="${i < 2 ? 'eager' : 'lazy'}">`
        : `<div class="todo" role="img" aria-label="그림 준비 중"><b>그림 준비 중 · ${esc(s.title || '')}</b><span>${esc(s.todo || '')}</span></div>`;
      return `<section class="scene" id="scene-${i + 1}">${pic}<div class="lines">${(s.lines || []).map(lineHtml).join('')}</div></section>`;
    }).join('');
    document.getElementById('end').hidden = false;
  }

  const chat = document.getElementById('chat');
  if (data && data.chatUrl) { chat.href = data.chatUrl; chat.target = '_blank'; chat.rel = 'noopener'; }
  else { chat.textContent = '대화 공개 예정'; chat.classList.add('soon'); chat.removeAttribute('href'); chat.setAttribute('aria-disabled', 'true'); }
  document.getElementById('toTop').addEventListener('click', e => { e.preventDefault(); window.scrollTo({ top: 0 }); });
}
