// 소설(小雪) 소개 페이지의 움직이는 부분(대화 시작 버튼, 상태창 체험)을 정하는 파일입니다.
// 고칠 곳은 바로 아래 '설정' 부분뿐입니다.

{
  // ===================== ✏️ 설정: 여기만 고치면 됩니다 =====================
  // 큰따옴표 " " 는 지우지 말고, 그 안의 글만 바꾸세요. 대사 안에 큰따옴표를 쓰려면 \" 로 적습니다.

  // 캐릭터챗 주소. 비어 있으면 버튼이 '공개 예정'으로 바뀝니다. 예: "https://..."
  const CHAT_URL = "";

  // 기온: 평년 낮 최고(11월 22일 서울 약 10도)와 시작할 때 평년보다 몇 도 높은지
  const NORMAL_TEMP = 10;
  const START_GAP = 14;

  // 단계별 표시. max = 그 단계가 끝나는 겨울기운(%), heart = 소설의 마음, breath = 입김, say = 소설의 대사, news = 오늘의 소식

  for (const id of ["cta", "cta2"]) {
    const a = document.getElementById(id);
    if (CHAT_URL) { a.href = CHAT_URL; a.target = "_blank"; a.rel = "noopener"; }
    else { a.textContent = "공개 예정"; a.classList.add("soon"); a.removeAttribute("href"); a.setAttribute("aria-disabled", "true"); }
  }

  const stages = [
    { max: 10, heart: "얼어붙음", breath: "없음", say: "\"…그 텀블러, 의미 있다고 생각해요?\"", news: "오늘의 소식 · 11월 낮 최고 기온 또 경신, 아이스 음료 매출 역대 최고" },
    { max: 30, heart: "금이 감", breath: "아주 희미함", say: "\"오늘은 좀 일찍 오셨네요. …그냥 그렇다고요.\"", news: "커뮤니티 · 오늘 처음으로 입김 나옴. 뭔가 오랜만인데" },
    { max: 55, heart: "스며듦", breath: "희미함", say: "\"창문, 한번 만져 볼래요? 낙서하기 좋을 거예요.\"", news: "오늘의 소식 · 올겨울 첫 서리, 붕어빵 노점 하나둘 돌아와" },
    { max: 80, heart: "풀림", breath: "선명함", say: "\"따뜻하네요. …이런 거였구나.\"", news: "커뮤니티 · 춥다고 욕하는데 왜 기분이 좋지" },
    { max: 101, heart: "녹아내림", breath: "선명함, 속눈썹에 서리", say: "\"다들 추워서 싫다더니, 왜 웃고 있어요?\"", news: "오늘의 소식 · 20년 만의 첫눈, 시민들 발걸음 멈추고 하늘 올려다봐" }
  ];
  // ===================== 설정 끝. 아래는 고치지 않아도 됩니다 =====================

  const $ = id => document.getElementById(id);
  const slider = $("vig"), svg = $("win"), fig = $("fig");
  const mix = (a, b, t) => a.map((x, i) => Math.round(x + (b[i] - x) * t));
  const rgb = c => `rgb(${c.join(",")})`;

  // 서리 결정 위치를 한 번만 만들어 둔다 (씨앗 고정 난수)
  let seed = 7;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const flakes = Array.from({ length: 90 }, () => {
    const edge = rnd(), t = rnd();
    const pos = edge < .35 ? [t, rnd() * .22] : edge < .7 ? [rnd() * .2, t] : edge < .85 ? [1 - rnd() * .2, t] : [t, 1 - rnd() * .2];
    return { x: pos[0], y: pos[1], r: 3 + rnd() * 9, a: rnd() * 60 };
  });

  function draw() {
    const W = fig.clientWidth, H = fig.clientHeight, v = +slider.value / 100;
    const sky = rgb(mix([255, 214, 170], [205, 222, 240], v)), sky2 = rgb(mix([255, 245, 228], [240, 246, 252], v));
    const sun = 1 - v;
    const n = Math.round(v * flakes.length);
    let frost = "";
    for (let i = 0; i < n; i++) {
      const f = flakes[i], x = f.x * W, y = f.y * H, r = f.r * (W / 700 + .4);
      frost += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${f.a.toFixed(0)})" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".9">` +
        [0, 60, 120].map(a => `<line x1="${-r}" y1="0" x2="${r}" y2="0" transform="rotate(${a})"/>`).join("") + `</g>`;
    }
    const snow = v > .82 ? Array.from({ length: 30 }, (_, i) => `<circle cx="${(i * 97 % 100) / 100 * W}" cy="${(i * 53 % 100) / 100 * H}" r="${2 + i % 3}" fill="#fff" opacity=".85"/>`).join("") : "";
    const bx = W * .5, by = H * .5;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.innerHTML = `
      <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky}"/><stop offset="1" stop-color="${sky2}"/></linearGradient>
      <radialGradient id="f" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="${(v * .75).toFixed(2)}"/></radialGradient></defs>
      <rect width="${W}" height="${H}" fill="url(#g)"/>
      <circle cx="${W * .78}" cy="${H * .26}" r="${Math.min(W, H) * .13}" fill="#ff8a4c" opacity="${(sun * .85).toFixed(2)}"/>
      <rect x="0" y="${H * .74}" width="${W}" height="${H * .26}" fill="${rgb(mix([214, 196, 178], [222, 230, 238], v))}"/>
      ${snow}
      <rect width="${W}" height="${H}" fill="url(#f)"/>
      ${frost}
      <ellipse cx="${bx}" cy="${by}" rx="${W * .16}" ry="${H * .08}" fill="#fff" opacity="${Math.max(0, v - .15).toFixed(2)}"/>
      <rect x="${W / 2 - 1}" y="0" width="2" height="${H}" fill="#fff" opacity=".7"/>
      <rect x="0" y="${H / 2 - 1}" width="${W}" height="2" fill="#fff" opacity=".7"/>`;
  }

  function update() {
    const p = +slider.value, s = stages.find(x => p < x.max);
    const dev = Math.round(START_GAP - p * (START_GAP + 2) / 100);
    $("temp").innerHTML = `${NORMAL_TEMP + dev}°C<span>평년보다 ${dev > 0 ? "+" : ""}${dev}</span>`;
    $("temp").style.color = dev > 6 ? "var(--heat)" : dev > 1 ? "var(--ink)" : "var(--frost)";
    $("r-v").textContent = p + "%";
    $("r-heart").textContent = s.heart;
    $("r-breath").textContent = s.breath;
    $("say").textContent = s.say;
    $("news").textContent = s.news;
    draw();
  }
  slider.addEventListener("input", update);
  const ro = new ResizeObserver(draw);
  ro.observe(fig);
  update();
}
