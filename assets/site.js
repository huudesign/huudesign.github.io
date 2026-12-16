// Dùng chung cho mọi trang: menu, thanh đầu trang, chữ hiện dần, video tự chạy, cuộn mượt.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.querySelector('.hd');

  // Menu trên điện thoại
  const toggle = header.querySelector('.mo');
  const setMenu = (open) => {
    header.classList.toggle('mo-ra', open);
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
  };
  toggle.addEventListener('click', () => setMenu(!header.classList.contains('mo-ra')));
  header.querySelector('.mn').addEventListener('click', (e) => {
    if (e.target.closest('a')) setMenu(false);
  });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setMenu(false);
  });

  // Thanh đầu trang: ẩn khi cuộn xuống, hiện khi cuộn lên; ẩn hẳn trên mục nền đen
  const darkSection = document.querySelector('.mt');
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    if (Math.abs(y - lastY) > 1) {
      header.classList.toggle('an', y > lastY && y > 200);
      lastY = y;
    }
    if (darkSection) {
      const box = darkSection.getBoundingClientRect();
      header.classList.toggle('tren-nen-den', box.top < 60 && box.bottom > 60);
    }
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Tách tiêu đề thành từng từ để hiện lần lượt
  const splitWords = (el) => {
    let index = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType !== Node.TEXT_NODE) return walk(child);
        const parts = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).filter(Boolean).forEach((text) => {
          if (!text.trim()) return parts.append(text);
          const word = document.createElement('span');
          word.className = 'w';
          word.textContent = text;
          word.style.transitionDelay = `${index++ * 35}ms`;
          parts.append(word);
        });
        child.replaceWith(parts);
      });
    };
    walk(el);
  };
  document.querySelectorAll('.words').forEach(splitWords);

  // Hiện dần khi cuộn tới. Nhảy nhanh qua một đoạn thì đoạn phía trên cũng được hiện luôn.
  let pending = [];
  const reveal = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    pending = pending.filter((el) => {
      if (el.getBoundingClientRect().top > innerHeight) return true;
      el.classList.add('in');
      reveal.unobserve(el);
      return false;
    });
  });
  window.revealOnScroll = (selector) => {
    document.querySelectorAll(selector).forEach((el) => {
      pending.push(el);
      reveal.observe(el);
    });
  };
  revealOnScroll('.words, .logos, .rv');

  // Video minh họa: chỉ chạy khi đang nằm trong màn hình
  const autoplay = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting && !calm) target.play().catch(() => {});
      else target.pause();
    });
  }, { threshold: 0.2 });
  window.autoplayInView = () => {
    document.querySelectorAll('video[data-auto]').forEach((video) => autoplay.observe(video));
  };
  autoplayInView();

  // Cuộn mượt
  if (window.Lenis && !calm) {
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)),
      smoothWheel: true,
    });
    window.lenis = lenis;
    const frame = (time) => {
      lenis.raf(time);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      const target = link.getAttribute('href');
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const section = target !== '#' && document.querySelector(target);
        const gap = section ? parseFloat(getComputedStyle(section).scrollMarginTop) || 0 : 0;
        const go = (onComplete) => {
          lenis.resize(); // đo lại, phòng khi trang vừa cao thêm
          lenis.scrollTo(section || 0, { offset: -gap, onComplete });
        };
        // Phần ở giữa có thể đổi chiều cao lúc đang cuộn, nên tới nơi thì chỉnh lại một lần
        go(() => {
          if (section && Math.abs(section.getBoundingClientRect().top - gap) > 4) go();
        });
      });
    });
  }
})();
