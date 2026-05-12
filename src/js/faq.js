/* ============================================================
 * faq.js — FAQ アコーディオン
 * ------------------------------------------------------------
 * .faq-q クリックで親の .faq-item に open クラスをトグルする。
 * 開閉アニメーションは CSS の max-height トランジションに任せている。
 *
 * 残タスク: aria-expanded 属性の同期（A11y 改善・D 工程で対応予定）。
 *
 * defer で読み込むこと。
 * ============================================================ */

document.querySelectorAll('.faq-q').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = btn.closest('.faq-item');
    if (item) item.classList.toggle('open');
  });
});
