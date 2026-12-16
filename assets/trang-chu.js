// Trang chủ: vòng video, khối "Nghề trước, AI sau", nhận xét và kết quả học viên, câu hỏi.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (x) => Math.min(Math.max(x, 0), 1);
  const easeOut = (x) => 1 - (1 - x) ** 3;

  /* ---------- Vòng video đầu trang ---------- */
  const hero = document.querySelector('.hero');
  const ring = document.getElementById('ring');
  const CLIPS = [6, 7, 9, 1, 2, 3, 4, 5, 8, 7, 9, 1, 2, 3, 4, 5];
  const STEP = 360 / CLIPS.length;
  const RADIUS = 723.2;
  const IDLE_SPEED = -0.00336; // độ mỗi mili giây

  const tiles = CLIPS.map((clip, i) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.style.transform = `rotateY(${i * STEP}deg) translateZ(-${RADIUS}px)`;
    card.innerHTML = `<video src="v/t${clip}.mp4?2" poster="v/t${clip}.jpg" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true"></video>`;
    ring.append(card);
    return { card, video: card.firstChild, inView: false, playing: false };
  });

  let angle = 0;
  let speed = IDLE_SPEED;
  let dragging = false;
  let heroInView = true;
  let frameId = 0;
  let lastFrame = 0;
  let lastX = 0;
  let lastMove = 0;

  const draw = () => {
    ring.style.transform = `translateZ(${RADIUS / 2}px) rotateY(${angle}deg)`;
    tiles.forEach((tile, i) => {
      const a = (((i * STEP + angle) % 360) + 360) % 360;
      const facing = a <= 100 || a >= 260;
      const play = facing && tile.inView && heroInView && !calm;
      tile.card.style.visibility = facing ? 'visible' : 'hidden';
      if (play === tile.playing) return;
      tile.playing = play;
      if (play) tile.video.play().catch(() => {});
      else tile.video.pause();
    });
  };
  const tick = (now) => {
    const dt = Math.min(now - lastFrame, 100);
    lastFrame = now;
    if (!dragging) {
      speed += (IDLE_SPEED - speed) * Math.min(dt * 0.0025, 1);
      angle += speed * dt;
    }
    draw();
    frameId = requestAnimationFrame(tick);
  };
  const start = () => {
    if (frameId || calm) return;
    lastFrame = performance.now();
    frameId = requestAnimationFrame(tick);
  };
  const stop = () => {
    cancelAnimationFrame(frameId);
    frameId = 0;
    draw();
  };

  const tileObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      tiles.find((t) => t.card === e.target).inView = e.isIntersecting;
    });
  });
  tiles.forEach((t) => tileObserver.observe(t.card));
  new IntersectionObserver(([e]) => {
    heroInView = e.isIntersecting;
    if (heroInView) start();
    else stop();
  }).observe(hero);
  draw();

  hero.addEventListener('pointerdown', (e) => {
    if (e.target.closest('a')) return;
    dragging = true;
    lastX = e.clientX;
    lastMove = performance.now();
    hero.classList.add('dang-keo');
    hero.setPointerCapture(e.pointerId);
  });
  hero.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const now = performance.now();
    const turn = (e.clientX - lastX) * 0.12;
    angle += turn;
    speed = turn / Math.max(now - lastMove, 1);
    lastX = e.clientX;
    lastMove = now;
    if (calm) draw();
  });
  const release = () => {
    dragging = false;
    hero.classList.remove('dang-keo');
  };
  hero.addEventListener('pointerup', release);
  hero.addEventListener('pointercancel', release);

  /* ---------- Khối đen thu nhỏ, bốn kỹ năng trượt ra ---------- */
  const why = document.getElementById('why');
  const whyBg = document.getElementById('whyBg');
  const skills = [...why.querySelectorAll('.st')];
  const ORDER = [0, 2, 1, 3];
  const onScroll = () => {
    const box = why.getBoundingClientRect();
    const p = clamp(-box.top / (box.height - innerHeight));
    whyBg.style.transform = `scale(${10 - 9 * easeOut(clamp((p - 0.05) / 0.15))})`;
    skills.forEach((el, i) => {
      const t = easeOut(clamp((p - (0.22 + ORDER[i] * 0.1)) / 0.07));
      const side = el.classList.contains('l') ? -1 : 1;
      el.style.opacity = t;
      el.style.transform = `translate(${side * 200 * (1 - t)}px, ${200 * (1 - t)}px)`;
    });
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ---------- Nhận xét và kết quả học viên ----------
     Bỏ file vào thư mục hv/ rồi điền vào hai danh sách dưới đây.
     kieu 'v': video (hv/01.mp4 + ảnh chờ hv/01.jpg) → file: '01'
     kieu 't': ảnh chụp tin nhắn (hv/tn1.jpg)        → file: 'tn1'
     Khi đăng web: đổi NHAP = false, ô chưa có file tự ẩn, cả mục trống thì ẩn cả mục. */
  const NHAP = false;
  const HV = [
    { kieu: 'v', file: '', ten: '', nghe: '', loi: '' },
    { kieu: 'v', file: '', ten: '', nghe: '', loi: '' },
    { kieu: 'v', file: '', ten: '', nghe: '', loi: '' },
    { kieu: 't', file: '', ten: '', nghe: '', loi: '' },
    { kieu: 't', file: '', ten: '', nghe: '', loi: '' },
    { kieu: 't', file: '', ten: '', nghe: '', loi: '' },
  ];
  const KQ = [
    { kieu: 'v', file: '', ten: '', nghe: '', loi: '' },
    { kieu: 'v', file: '', ten: '', nghe: '', loi: '' },
    { kieu: 'v', file: '', ten: '', nghe: '', loi: '' },
    { kieu: 't', file: '', ten: '', nghe: '', loi: '' },
    { kieu: 't', file: '', ten: '', nghe: '', loi: '' },
    { kieu: 't', file: '', ten: '', nghe: '', loi: '' },
  ];

  const media = (h, label) => {
    if (h.file && h.kieu === 'v') return `<video src="hv/${h.file}.mp4" poster="hv/${h.file}.jpg" controls playsinline preload="none"></video>`;
    if (h.file) return `<img src="hv/${h.file}.jpg" alt="${label.alt} ${h.ten}" loading="lazy">`;
    const play = '<i><svg width="20" height="20" aria-hidden="true"><use href="#i-phat"/></svg></i>';
    return `<div class="cho-v">${h.kieu === 'v' ? play + label.video : label.anh}</div>`;
  };
  const card = (h, label) => `
    <div class="rv"><div class="in-card">
      <div class="who">
        <div class="av">${h.ten ? h.ten.trim().split(' ').pop()[0] : ''}</div>
        <div><b>${h.ten || 'Tên học viên'}</b><small>${h.nghe || 'Nghề nghiệp'}</small></div>
      </div>
      <p class="loi-hv">${h.loi || label.loi}</p>
      <div class="o ${h.kieu}">${media(h, label)}</div>
    </div></div>`;
  const render = (list, gridId, sectionId, label) => {
    const items = list.filter((h) => NHAP || h.file);
    document.getElementById(sectionId).hidden = !items.length;
    document.getElementById(gridId).innerHTML = items.map((h) => card(h, label)).join('');
    revealOnScroll(`#${gridId} .rv`);
  };
  render(HV, 'nx', 'nhan-xet', {
    video: 'Chờ video học viên',
    anh: 'Chờ ảnh chụp tin nhắn',
    alt: 'Tin nhắn của',
    loi: 'Câu nhận xét của học viên sẽ nằm ở đây.',
  });
  render(KQ, 'kq', 'ket-qua', {
    video: 'Chờ video học viên tự dựng',
    anh: 'Chờ ảnh kết quả',
    alt: 'Kết quả của',
    loi: 'Kết quả của học viên sau khóa học sẽ nằm ở đây.',
  });

  /* ---------- Câu hỏi thường gặp ---------- */
  document.getElementById('faq').addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (!button) return;
    button.setAttribute('aria-expanded', button.closest('.qa').classList.toggle('open'));
  });
})();
