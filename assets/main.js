// ---- スマホのメニュー ----
(() => {
  const btn = document.getElementById('menuBtn'), menu = document.getElementById('menu');
  if (!btn) return;
  const set = open => {
    menu.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open);
    btn.textContent = open ? '閉じる' : 'メニュー';
  };
  btn.addEventListener('click', () => set(!menu.classList.contains('open')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { set(false); btn.focus(); } });
})();

// ---- トップの映像: 静止画を先に出し、再生できたら映像に替える ----
(() => {
  const video = document.getElementById('heroVideo'), btn = document.getElementById('heroBtn');
  if (!video) return;
  const label = () => { btn.textContent = video.paused ? '映像を動かす' : '映像を止める'; };
  let wanted = !matchMedia('(prefers-reduced-motion: reduce)').matches; // 動かしたいかどうか（本人の操作が優先）
  const play = () => video.play().then(() => video.classList.add('on')).catch(() => {}).finally(() => { btn.hidden = false; label(); });
  btn.addEventListener('click', () => { wanted = video.paused; if (wanted) play(); else { video.pause(); label(); } });
  // 動きを減らす設定の方には、止めたまま見せる
  if (wanted) play(); else { btn.hidden = false; label(); }
  // 画面の外や別のタブでは止めて、戻ったら続きから動かす（電池と通信の節約）
  const sync = visible => { if (!wanted) return; if (visible && video.paused) play(); else if (!visible && !video.paused) { video.pause(); label(); } };
  if ('IntersectionObserver' in window) new IntersectionObserver(es => sync(es[0].isIntersecting), { threshold: .12 }).observe(video);
  document.addEventListener('visibilitychange', () => sync(!document.hidden));
})();

// ---- お問い合わせフォーム ----
(() => {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const btn = document.getElementById('submitBtn');
  const text = document.getElementById('submitText');
  const spinner = btn.querySelector('.spinner');
  const status = document.getElementById('formStatus');
  const MAIL = 'info@bell-noise.com';
  const checks = {
    name: v => v ? '' : 'お名前をご記入ください。',
    email: v => !v ? 'メールアドレスをご記入ください。'
      : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'メールアドレスの形をご確認ください（例: name@example.com）。',
    message: v => v ? '' : 'ご相談の内容をご記入ください。',
  };

  function check(id) {
    const el = document.getElementById(id), err = document.getElementById(id + '-err');
    const msg = checks[id](el.value.trim());
    err.textContent = msg; err.hidden = !msg;
    if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
    return !msg;
  }
  for (const id in checks) {
    document.getElementById(id).addEventListener('input', e => { if (e.target.hasAttribute('aria-invalid')) check(id); });
  }
  function say(msg, type) { status.textContent = msg; status.className = 'form-status ' + (type || ''); }

  let sending = false;
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (sending) return;
    say('');
    const bad = Object.keys(checks).filter(id => !check(id));
    if (bad.length) { document.getElementById(bad[0]).focus(); return; }

    sending = true;
    btn.disabled = true;
    // 一瞬で終わるときにちらつかないよう、少し待ってから待ち表示を出す
    const timer = setTimeout(() => { spinner.hidden = false; text.textContent = '送信しています…'; }, 150);
    const stop = new AbortController();
    const limit = setTimeout(() => stop.abort(), 20000);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
        signal: stop.signal,
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        form.reset();
        say('送信しました。お問い合わせありがとうございます。内容を確認して、メールでお返事します。', 'ok');
      } else if (res.status === 400 && data.error) {
        say(data.error, 'err');
      } else {
        say(`送信できませんでした。お手数ですが、時間をおいてもう一度送信するか、${MAIL} へメールでご連絡ください。`, 'err');
      }
    } catch {
      say(`通信が途切れ、送信できたか確認できませんでした。電波の状態を確かめてもう一度送信するか、${MAIL} へメールでご連絡ください。`, 'err');
    } finally {
      clearTimeout(timer); clearTimeout(limit);
      spinner.hidden = true; text.textContent = '送信する';
      btn.disabled = false; sending = false;
    }
  });
})();
