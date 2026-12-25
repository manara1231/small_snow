// 프롤로그 비주얼노벨 버전: scenes.js 의 대본을 한 줄씩 넘깁니다. (웹툰 버전과는 따로 움직입니다)
// ✏️ 글자 나오는 속도, 자동 진행 시간, 속도 버튼의 배속 단계는 바로 아래에서 고치면 됩니다.
{
  const TYPE_MS = 34;          // 글자 하나가 나오는 시간 (작을수록 빠름)
  const AUTO_WAIT_MS = 1400;   // 자동 진행 때 한 줄을 다 보여 준 뒤 기다리는 시간
  const AUTO_PER_CHAR_MS = 45; // 자동 진행 때 글자 수만큼 더 기다리는 시간
  const SPEEDS = [1, 2, 3, 4, 0]; // [속도] 버튼이 차례로 바꾸는 배속. 0 은 '즉시'(한 번에 다 보여 줌)

  const data = window.PROLOGUE;
  const $ = id => document.getElementById(id);
  const stage = $('stage'), box = $('box'), who = $('who'), text = $('text');
  const picA = $('picA'), picB = $('picB'), blur = $('blur'), todo = $('todo');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 글자 속도: 고른 값은 이 브라우저에 기억해 둠
  let speed = 1;
  try { const v = localStorage.getItem('soseol-vn-speed'); if (v !== null && SPEEDS.includes(Number(v))) speed = Number(v); } catch (e) {}
  function showSpeed() { $('btnSpeed').textContent = speed ? `속도 x${speed}` : '속도 즉시'; }
  function cycleSpeed() {
    speed = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length];
    try { localStorage.setItem('soseol-vn-speed', String(speed)); } catch (e) {}
    showSpeed();
    if (typing && !speed) { clearInterval(typing); typing = null; text.textContent = full; afterLine(); }
    else if (typing) restartTyping();
  }

  // 모든 장면의 줄을 한 줄로 펼침: [장면 번호, 줄]
  const steps = [];
  (data?.scenes || []).forEach((s, si) => (s.lines?.length ? s.lines : [{ kind: 'narration', text: '' }]).forEach(l => steps.push([si, l])));

  let i = -1, shownScene = -1, typing = null, full = '', auto = false, autoTimer = null, front = picA, clean = false;

  function showScene(si) {
    if (si === shownScene) return;
    shownScene = si;
    const s = data.scenes[si];
    $('sceneName').textContent = s.title || '';
    $('count').textContent = `${si + 1} / ${data.scenes.length}`;
    if (s.dark || s.rest) {            // 그림 없는 검은 화면 (rest: 쉬어 가는 장면)
      picA.classList.remove('on'); picB.classList.remove('on');
      blur.style.backgroundImage = 'none';
      todo.hidden = true;
    } else if (s.image) {
      todo.hidden = true;
      const back = front === picA ? picB : picA;
      back.onload = () => { back.classList.add('on'); front.classList.remove('on'); front = back; };
      back.alt = s.alt || '';
      back.src = s.image;
      blur.style.backgroundImage = `url("${s.image}")`;
    } else {
      picA.classList.remove('on'); picB.classList.remove('on');
      blur.style.backgroundImage = 'none';
      $('todoTitle').textContent = `그림 준비 중 · ${s.title || ''}`;
      $('todoText').textContent = s.todo || '';
      todo.hidden = false;
    }
  }

  // 화면에 보이는 글: 속마음은 괄호, 옛 목소리는 따옴표
  function shown(l) {
    if (l.kind === 'think') return `(${l.text})`;
    if (l.kind === 'echo') return `“${l.text}”`;
    if (l.kind === 'sound') return `『${l.text.trim()}』`;   // TV, 휴대폰, 스피커 같은 소리
    return l.text || '';            // "pause": 글 없이 그림만
  }

  function render(line) {
    box.className = `box k-${line.kind || 'narration'}`;
    const name = line.kind === 'think' ? '소설' : line.kind === 'echo' ? '???' : (line.who || '');
    who.textContent = name;
    full = shown(line);
    clearInterval(typing); typing = null;
    if (reduce || !speed) { text.textContent = full; afterLine(); return; }
    typed = 0; text.textContent = '';
    restartTyping();
  }

  let typed = 0;
  function restartTyping() {
    clearInterval(typing);
    typing = setInterval(() => {
      typed++; text.textContent = full.slice(0, typed);
      if (typed >= full.length) { clearInterval(typing); typing = null; afterLine(); }
    }, TYPE_MS / speed);
  }

  // 대사 칸 높이 고정: 화면 너비에서 가장 긴 대사가 차지하는 높이로 맞춤 (줄 수가 바뀌어도 상자가 들썩이지 않게)
  function fitBox() {
    const say = $('say'), keepClass = box.className, keepHTML = text.innerHTML;
    say.style.height = 'auto';
    let h = 0;
    steps.forEach(([, l]) => {
      box.className = `box k-${l.kind || 'narration'}`;
      text.textContent = shown(l) + ' ▾';
      h = Math.max(h, text.offsetHeight);
    });
    box.className = keepClass; text.innerHTML = keepHTML;
    say.style.height = h ? h + 'px' : '';
  }
  let fitTimer;
  addEventListener('resize', () => { clearTimeout(fitTimer); fitTimer = setTimeout(fitBox, 80); });
  document.fonts?.ready.then(fitBox);

  function afterLine() {
    text.insertAdjacentHTML('beforeend', '<span class="caret">▾</span>');
    $('btnPrev').disabled = i <= 0;
    if (auto && !clean) { clearTimeout(autoTimer); autoTimer = setTimeout(next, AUTO_WAIT_MS + full.length * AUTO_PER_CHAR_MS); }
  }

  function go(k) {
    if (k < 0) return;
    if (k >= steps.length) { finish(); return; }
    i = k;
    $('end').hidden = true;
    const [si, line] = steps[i];
    showScene(si);
    stage.classList.toggle('blackout', !!line.dark);   // 그 줄만 검은 화면
    render(line);
  }

  function next() {
    clearTimeout(autoTimer);
    if (typing) { clearInterval(typing); typing = null; text.textContent = full; afterLine(); return; }
    go(i + 1);
  }
  function prev() { clearTimeout(autoTimer); go(i - 1); }

  function finish() {
    clearTimeout(autoTimer); setAuto(false);
    $('end').hidden = false;
  }
  function setAuto(on) {
    auto = on; $('btnAuto').setAttribute('aria-pressed', String(on));
    $('btnAuto').textContent = on ? '자동 ■' : '자동';
    if (on && !typing) next();
  }

  // 글자 숨기기: 그림만 보기. 숨긴 상태에서는 화면을 누르거나 아무 키나 누르면 다시 나타남
  function setClean(on) {
    clean = on; stage.classList.toggle('clean', on);
    if (on) { clearTimeout(autoTimer); }
    else if (auto && !typing) { autoTimer = setTimeout(next, AUTO_WAIT_MS); }
  }

  stage.addEventListener('click', e => {
    if (clean) { setClean(false); return; }
    if (e.target.closest('a, button, .end, .bar')) return;
    next();
  });
  $('btnPrev').addEventListener('click', prev);
  $('btnAuto').addEventListener('click', () => setAuto(!auto));
  $('btnSpeed').addEventListener('click', cycleSpeed);
  showSpeed();
  $('btnHide').addEventListener('click', e => { e.stopPropagation(); setClean(true); });
  $('btnRestart').addEventListener('click', () => { shownScene = -1; go(0); });
  // 마우스 휠: 내리면 다음, 올리면 이전 (터치패드처럼 잘게 여러 번 오는 경우를 모아서 한 번으로 침)
  const WHEEL_GAP_MS = 280;  // 한 번 넘긴 뒤 다음 휠을 받기까지 쉬는 시간
  let wheelSum = 0, wheelLock = 0;
  stage.addEventListener('wheel', e => {
    e.preventDefault();
    if (clean) { setClean(false); return; }
    const now = performance.now();
    const dy = e.deltaMode ? e.deltaY * 40 : e.deltaY;
    if (now < wheelLock) {
      // 터치패드의 잔떨림(작은 값이 계속 들어옴)은 멈출 때까지 기다림. 마우스 휠 한 칸(큰 값)은 그대로 둠
      if (Math.abs(dy) < 50) wheelLock = Math.max(wheelLock, now + 150);
      return;
    }
    wheelSum += dy;
    if (Math.abs(wheelSum) < 40) return;
    const down = wheelSum > 0;
    wheelSum = 0; wheelLock = now + WHEEL_GAP_MS;
    if (down) { if ($('end').hidden) next(); }
    else { if (!$('end').hidden) $('end').hidden = true; prev(); }
  }, { passive: false });

  document.addEventListener('keydown', e => {
    if (clean) { e.preventDefault(); setClean(false); return; }
    if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') { e.preventDefault(); if ($('end').hidden) next(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
    else if (e.key === 's' || e.key === 'S' || e.key === 'ㄴ') { e.preventDefault(); cycleSpeed(); }
    else if (e.key === 'h' || e.key === 'H' || e.key === 'ㅗ') { e.preventDefault(); setClean(true); }
  });

  const chat = $('chat');
  if (data?.chatUrl) { chat.href = data.chatUrl; chat.target = '_blank'; chat.rel = 'noopener'; }
  else { chat.textContent = '대화 공개 예정'; chat.classList.add('soon'); chat.removeAttribute('href'); chat.setAttribute('aria-disabled', 'true'); }

  // 개발용 장면 목록(dev-scenes.js)이 쓰는 연결. 공개 때 그 파일을 지우면 이 줄은 아무 일도 하지 않습니다.
  window.__vnDev = { go: k => { clearTimeout(autoTimer); go(k); }, current: () => i };

  if (!steps.length) { text.textContent = '대본(scenes.js)을 읽지 못했습니다. 쉼표나 따옴표가 빠지지 않았는지 확인해 주세요.'; }
  else { fitBox(); go(0); }
}
