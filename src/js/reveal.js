/* ============================================================
 * reveal.js — スクロール連動の演出 2 種
 * ------------------------------------------------------------
 *  1. Topbar の scrolled クラス付替（透明 → 白背景）
 *  2. .reveal 要素の入場アニメーション（IntersectionObserver）
 *
 * 04_design_spec.md の指示に従い、両方とも reveal.js に同居。
 * 個別の機能なので将来分離してもよい（その場合は js/topbar.js）。
 *
 * defer で読み込むこと。
 * ============================================================ */

// ---------- 1. Topbar scroll state ----------
const topbar = document.getElementById('topbar');
if (topbar) {
  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) topbar.classList.add('scrolled');
    else topbar.classList.remove('scrolled');
  });
}

// ---------- 2. Reveal on scroll ----------
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((e, i) => {
    if (e.isIntersecting) {
      // 60ms 単位でずらして連続感を出す（複数同時表示時）
      setTimeout(() => e.target.classList.add('in'), i * 60);
      revealObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
