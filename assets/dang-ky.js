// Form đăng ký sớm. Gửi về kho liên hệ của aisalemedia.com (bảng contact_messages).
(() => {
  // Bản nháp: kiểm tra đủ bước nhưng KHÔNG gửi dữ liệu đi. Khi đăng web đổi thành false
  // (máy chủ phải mở cho tên miền này và có chủ đề TOPIC trước).
  const NHAP = false;
  const ENDPOINT = 'https://www.aisalemedia.com/api/contact';
  const TOPIC = 'Đăng ký khóa học';

  const form = document.getElementById('form-dk');
  const button = form.querySelector('[type=submit]');
  const status = form.querySelector('.dk-tb');
  const done = document.getElementById('dk-xong');
  const value = (name) => form.elements[name].value.trim();

  const RULES = {
    name: () => (value('name').length < 2 ? 'Bạn nhập họ tên giúp mình.' : ''),
    phone: () => {
      const digits = value('phone').replace(/\D/g, '').length;
      return digits < 9 || digits > 13 || !/^[0-9+ .()-]{8,20}$/.test(value('phone')) ? 'Số điện thoại chưa đúng.' : '';
    },
    email: () => (/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(value('email')) ? '' : 'Email chưa đúng, ví dụ: ten@gmail.com.'),
    consent: () => (form.elements.consent.checked ? '' : 'Bạn tích ô đồng ý để mình được phép liên hệ lại.'),
  };
  const check = (name) => {
    const error = RULES[name]();
    const field = form.elements[name];
    field.setAttribute('aria-invalid', Boolean(error));
    document.getElementById(field.getAttribute('aria-describedby')).textContent = error;
    return !error;
  };
  Object.keys(RULES).forEach((name) => {
    const field = form.elements[name];
    field.addEventListener('input', () => {
      if (field.getAttribute('aria-invalid') === 'true') check(name);
    });
  });

  const finish = () => {
    form.hidden = true;
    done.hidden = false;
    done.querySelector('b').textContent = NHAP ? 'Bản nháp: form chạy đúng, chưa gửi đi.' : 'Đã nhận đăng ký của bạn.';
    done.focus();
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const wrong = Object.keys(RULES).filter((name) => !check(name));
    if (wrong.length) return form.elements[wrong[0]].focus();
    if (NHAP) return finish();

    button.disabled = true;
    status.textContent = 'Đang gửi…';
    try {
      const response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: value('name'),
          phone: value('phone'),
          email: value('email'),
          website: value('website'), // ô bẫy bot, người thật không thấy
          topic: TOPIC,
          message: `Đăng ký sớm khóa Smart Editor Mastery. Chuyên đề quan tâm: ${value('chuyen-de') || 'chưa chọn'}.`,
          consent: true,
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.error);
      finish();
    } catch (error) {
      const known = error instanceof TypeError || error instanceof SyntaxError ? '' : error.message;
      status.textContent = known || 'Chưa gửi được. Bạn thử lại, hoặc nhắn mình qua Facebook ở cuối trang.';
    } finally {
      button.disabled = false;
    }
  });
})();
