/* ============================================================
 * motion.js — モーション拡張のうち JS が必要な分
 * ------------------------------------------------------------
 * 現状は数値カウンターのみ（`.stat .num` を 0 から target へ加算）。
 * 入場演出・hover ken burns・SCROLL float など他は motion.css 側で完結。
 *
 * 仕様:
 *  - .stat .num の中身（textNode + 任意の <span class="small">+</span>）から
 *    数字を抽出
 *  - IntersectionObserver で初めて見えたタイミングで 0 → target に加算
 *  - 加算は ease-out cubic、所要 1.6s
 *  - prefers-reduced-motion を尊重（即座に最終値を表示）
 *
 * defer で読み込むこと。
 * ============================================================ */

(function () {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DURATION = 1600; // ms

  function animateCount(textNode, target, duration) {
    // rAF はバックグラウンドタブやプレビュー環境でスロットリングされるため、
    // setInterval ベースで実装（16ms ≒ 60fps）
    const start = performance.now();
    const interval = setInterval(() => {
      const t = Math.min((performance.now() - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3); // ease-out cubic
      textNode.nodeValue = String(Math.round(target * eased));
      if (t >= 1) clearInterval(interval);
    }, 16);
  }

  function setupCounter(numEl) {
    const txt = numEl.firstChild;
    if (!txt || txt.nodeType !== Node.TEXT_NODE) return;
    const target = parseInt(txt.nodeValue.trim(), 10);
    if (Number.isNaN(target)) return;
    if (reduced) {
      // reduced motion: 即値表示、observer は付けない
      return;
    }
    // 初期値を 0 にしておく（in 入場時点で 0 から加算）
    txt.nodeValue = '0';
    return target;
  }

  const targets = new Map(); // numEl -> target value
  document.querySelectorAll('.stat .num').forEach(el => {
    const target = setupCounter(el);
    if (target != null) targets.set(el, target);
  });

  if (targets.size === 0) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = targets.get(el);
      if (target == null) return;
      animateCount(el.firstChild, target, DURATION);
      // 親 .stat にも .in を付けて motion.css の他の演出と協調
      el.closest('.stat')?.classList.add('in');
      observer.unobserve(el);
    });
  }, { threshold: 0.4 });

  targets.forEach((_, el) => observer.observe(el));
})();
