// Trang Portfolio: lưới video, bộ lọc và khung xem phóng to.
(() => {
  // [file trong pf/, tỉ lệ khung, nhóm, tên, việc đã làm, mô tả]
  const PF = [
    ['lalalay', 0.5625, 'Bất động sản', 'Tâm điểm mới phía Tây', 'Dựng, chữ, bản đồ', 'Video có người dẫn cho dự án Lalalay. Thẻ ảnh nằm sau người dẫn, chữ khớp lời, bản đồ vị trí.'],
    ['gomax', 1.7778, 'Quảng cáo', 'TVC Gomax Digital', 'Motion graphics, âm thanh', 'Phim giới thiệu doanh nghiệp dựng hoàn toàn bằng đồ họa chuyển động.'],
    ['astor', 0.5625, 'Bất động sản', 'Astor 1 Ciputra', 'Dựng, bản đồ, chữ', 'Video ngắn giới thiệu vị trí và tiện ích dự án, có người dẫn và bản đồ vệ tinh.'],
    ['tara', 1, 'Bất động sản', 'Tara Maison', 'Motion graphics', 'Video dự án khổ vuông, chữ ánh vàng và phối cảnh nhiều lớp.'],
    ['exiled', 1.7778, 'Tài liệu và bản đồ', 'Exiled to Australia', 'Bản đồ, dựng, âm thanh', 'Kể lại hành trình trên bản đồ vệ tinh, kết hợp tranh tư liệu.'],
    ['coffee', 0.5625, 'Motion graphics', 'Hai quán cà phê', 'Motion giao diện', 'Câu chuyện kinh doanh kể bằng các thẻ giao diện chuyển động.'],
    ['mercedes', 1.7778, 'Tài liệu và bản đồ', 'Startup và nhà máy Mercedes', 'Dựng, bản đồ, tư liệu', 'Phim tài liệu kinh doanh, kết hợp tư liệu và bản đồ dữ liệu.'],
    ['neutron', 1.7778, 'Tài liệu và bản đồ', 'Estrella de neutrones', 'Dựng cảnh 3D, âm thanh', 'Video khoa học vũ trụ tiếng Tây Ban Nha với cảnh 3D.'],
    ['aurora', 1.7778, 'Motion graphics', 'Aurora Residence', 'Chữ 3D, chuyển cảnh', 'Intro dự án ngắn với chữ và hình chuyển động trong không gian 3D.'],
    ['deepwork', 1.7778, 'Âm nhạc', 'Deep Work Mix', 'Visualizer', 'Hình ảnh sóng nhạc chạy theo bản mix.'],
  ];
  const $ = (id) => document.getElementById(id);
  const grid = $('pf');
  const filters = $('flt');
  const dialog = $('dlg');
  const player = $('dV');
  const ALL = 'Tất cả';

  grid.innerHTML = PF.map(([file, ratio, , name, work], i) => `
    <button class="it" data-i="${i}" style="--r:${ratio}">
      <span class="fr"><video src="pf/${file}.mp4" poster="pf/${file}.jpg" muted loop playsinline preload="none" data-auto tabindex="-1"></video>
      <span class="pl"><svg width="14" height="14" aria-hidden="true"><use href="#i-phat"/></svg></span></span>
      <b>${name}</b><small>${work}</small>
    </button>`).join('');
  autoplayInView();

  const groups = [ALL, ...new Set(PF.map((p) => p[2]))];
  filters.innerHTML = groups.map((g, i) => `<button aria-pressed="${!i}">${g}</button>`).join('');
  filters.addEventListener('click', (e) => {
    const picked = e.target.closest('button');
    if (!picked) return;
    [...filters.children].forEach((b) => b.setAttribute('aria-pressed', b === picked));
    [...grid.children].forEach((item) => {
      item.hidden = picked.textContent !== ALL && PF[item.dataset.i][2] !== picked.textContent;
    });
  });

  grid.addEventListener('click', (e) => {
    const item = e.target.closest('.it');
    if (!item) return;
    const [file, , , name, , note] = PF[item.dataset.i];
    player.src = `pf/${file}-full.mp4`;
    player.poster = `pf/${file}.jpg`;
    $('dT').textContent = name;
    $('dP').textContent = note;
    dialog.showModal();
    window.lenis?.stop();
    player.play().catch(() => {});
  });
  $('dX').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    player.pause();
    player.removeAttribute('src');
    player.load();
    window.lenis?.start();
  });
})();
