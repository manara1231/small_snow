// ─────────────────────────────────────────────────────────────
// 개발용 장면 목록 (형석 님 확인용)
//   · 비주얼노벨 화면에서 ` 키(숫자 1 왼쪽)를 누르면 열리고 닫힙니다.
//     주소 끝에 ?dev 를 붙여 열어도 됩니다.
//   · 장면을 누르면 그 장면의 첫 줄로 바로 갑니다.
//   · 공개할 때는 novel.html 의 dev-scenes.js 줄 하나와 이 파일을 지우면 끝입니다.
// ─────────────────────────────────────────────────────────────
{
  const data = window.PROLOGUE, vn = window.__vnDev;
  if (data && vn) {
    // 장면마다 첫 줄이 몇 번째 걸음인지 (novel.js 와 같은 방식으로 셈)
    const firstStep = []; let n = 0;
    data.scenes.forEach(s => { firstStep.push(n); n += (s.lines?.length || 1); });
    const sceneOf = k => { let si = 0; firstStep.forEach((f, j) => { if (k >= f) si = j; }); return si; };

    const css = document.createElement('style');
    css.textContent = `
#devScenes{position:fixed;top:0;right:0;bottom:0;width:300px;z-index:50;background:rgba(8,12,18,.92);border-left:1px solid rgba(160,200,255,.18);
  font:14px/1.4 system-ui,sans-serif;color:#d9e6f3;display:flex;flex-direction:column;backdrop-filter:blur(6px)}
#devScenes[hidden]{display:none}
body.dev-open .stage{right:300px;width:auto}
#devScenes header{display:flex;align-items:center;justify-content:space-between;padding:12px 14px;border-bottom:1px solid rgba(160,200,255,.12);font-weight:700}
#devScenes header small{font-weight:400;color:#8ea3b8;margin-left:6px}
#devScenes header button{background:none;border:0;color:#9fb4c9;font-size:20px;cursor:pointer;line-height:1}
#devScenes ol{list-style:none;margin:0;padding:6px;overflow:auto;flex:1}
#devScenes li{display:flex;gap:10px;align-items:center;padding:6px;border-radius:8px;cursor:pointer}
#devScenes li:hover{background:rgba(160,200,255,.08)}
#devScenes li.on{background:rgba(120,170,255,.22)}
#devScenes .th{flex:none;width:56px;height:42px;border-radius:5px;background:#000 center/cover no-repeat;border:1px solid rgba(255,255,255,.08);
  display:grid;place-items:center;font-size:11px;color:#7d8fa3}
#devScenes .tt{min-width:0}
#devScenes .tt b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#devScenes .tt span{display:block;color:#8ea3b8;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}`;
    document.head.appendChild(css);

    const panel = document.createElement('aside');
    panel.id = 'devScenes';
    panel.innerHTML = `<header><span>장면 목록<small>개발용 · \` 키</small></span><button type="button" aria-label="닫기">×</button></header><ol></ol>`;
    const list = panel.querySelector('ol');
    data.scenes.forEach((s, si) => {
      const li = document.createElement('li');
      const th = document.createElement('div'); th.className = 'th';
      if (s.dark) th.textContent = '검은 화면';
      else if (s.image) th.style.backgroundImage = `url("${s.image}")`;
      else th.textContent = '그림 없음';
      const tt = document.createElement('div'); tt.className = 'tt';
      const b = document.createElement('b'); b.textContent = `${si + 1}. ${s.title || '(제목 없음)'}`;
      const sp = document.createElement('span'); sp.textContent = (s.lines?.[0]?.text) || '';
      tt.append(b, sp); li.append(th, tt);
      li.addEventListener('click', e => { e.stopPropagation(); vn.go(firstStep[si]); });
      list.appendChild(li);
    });
    document.body.appendChild(panel);

    const KEY = 'soseol-vn-dev';
    let open = new URLSearchParams(location.search).has('dev');
    try { if (!open) open = localStorage.getItem(KEY) === '1'; } catch (e) {}
    const setOpen = v => { open = v; panel.hidden = !v; document.body.classList.toggle('dev-open', v); try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) {} };
    setOpen(open);
    panel.querySelector('header button').addEventListener('click', () => setOpen(false));
    panel.addEventListener('wheel', e => e.stopPropagation());
    document.addEventListener('keydown', e => {
      if (e.key === '`' || e.key === '~' || e.code === 'Backquote') { e.preventDefault(); e.stopImmediatePropagation(); setOpen(!open); }
    }, true);

    // 지금 보고 있는 장면 표시
    let last = -1;
    setInterval(() => {
      const si = sceneOf(vn.current());
      if (si === last) return;
      list.children[last]?.classList.remove('on');
      list.children[si]?.classList.add('on');
      if (open) list.children[si]?.scrollIntoView({ block: 'nearest' });
      last = si;
    }, 250);
  }
}
