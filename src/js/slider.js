/* ============================================================
 * slider.js — Hero スライドショー
 * ------------------------------------------------------------
 * 6 秒間隔で 3 枚の背景画像をクロスフェード。
 * - インジケータークリックで手動切替
 * - タブ非表示時は停止（バッテリー節約 & background tab CPU 抑制）
 * - 切替アニメーション中は CSS の opacity transition + Ken Burns
 *   ズームに任せている（slider.js は active クラスの付替えだけ）
 *
 * defer で読み込むこと。.hero-slide / .hero-indicator / #heroCurrent
 * が DOM に存在することを前提にしている。
 * ============================================================ */

(function () {
  const slides = document.querySelectorAll('.hero-slide');
  const indicators = document.querySelectorAll('.hero-indicator');
  const counter = document.getElementById('heroCurrent');
  if (slides.length === 0 || indicators.length === 0 || !counter) return;

  const INTERVAL = 6000; // 6秒ごとに切替
  let current = 0;
  let timer = null;

  function show(idx) {
    slides.forEach((s, i) => s.classList.toggle('active', i === idx));
    indicators.forEach((ind, i) => {
      ind.classList.remove('active');
      // CSS transition を再起動するため一旦リフロー
      void ind.offsetWidth;
      if (i === idx) ind.classList.add('active');
    });
    counter.textContent = String(idx + 1).padStart(2, '0');
    current = idx;
  }

  function next() {
    show((current + 1) % slides.length);
  }

  function start() {
    stop();
    timer = setInterval(next, INTERVAL);
  }

  function stop() {
    if (timer) { clearInterval(timer); timer = null; }
  }

  // 初期化
  show(0);
  start();

  // インジケータークリックで手動切替
  indicators.forEach(ind => {
    ind.addEventListener('click', () => {
      const idx = parseInt(ind.dataset.slide, 10);
      show(idx);
      start(); // タイマーリセット
    });
  });

  // タブ非表示時は停止
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop(); else start();
  });
})();
