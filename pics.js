// pics.js: every picture on the site with its natural size, so litehtml can lay out before anything downloads.
export const PICS = {
  'img/doc-house.webp': [788, 313],
  'img/f-3d-gear.webp': [1200, 900],
  'img/f-3d-hist.webp': [1200, 900],
  'img/f-3d-print.webp': [1200, 900],
  'img/f-cad-edit.webp': [1200, 900],
  'img/f-cad-measure.webp': [1200, 900],
  'img/f-cad-view.webp': [1200, 900],
  'img/f-office-doc.webp': [1200, 900],
  'img/f-office-hwp.webp': [1200, 900],
  'img/f-office-pdf.webp': [1200, 900],
  'img/f-office-xls.webp': [1200, 900],
  'img/logo-dark.svg': [304, 92],
  'img/logo-light.svg': [304, 92],
  'img/r-cad.webp': [1200, 750],
  'img/r-office.webp': [1200, 750],
  'img/r-papers.webp': [1200, 750],
  'img/r-remote.webp': [1200, 750],
  'img/r-scanner.webp': [1200, 750],
  'img/r-sprout.webp': [1200, 750],
  'img/r-three-d.webp': [1200, 750],
  'img/r-tree.webp': [1200, 750],
  'img/s-back-f.webp': [1200, 750],
  'img/s-both-f.webp': [1200, 750],
  'img/s-hide-f.webp': [1200, 900],
  'img/s-scan-f.webp': [1200, 900],
  'img/s-term-f.webp': [1200, 900],
  'img/s-text-f.webp': [1200, 900],
  'img/t-cad.webp': [1000, 1120],
  'img/t-office.webp': [1000, 1120],
  'img/t-remote.webp': [1000, 1120],
  'img/t-scanner.webp': [1000, 1120],
  'img/t-three-d.webp': [1000, 1120],
  'img/tw-cad.webp': [1600, 760],
  'img/tw-office.webp': [1600, 760],
  'img/tw-remote.webp': [1600, 760],
  'img/tw-scanner.webp': [1600, 760],
  'img/tw-three-d.webp': [1600, 760],
  'img/w-3d.webp': [1600, 900],
  'img/w-cad.webp': [1600, 900],
  'img/w-office.webp': [1600, 900],
  'img/z-1.webp': [560, 560],
  'img/z-2.webp': [560, 560],
  'img/z-3.webp': [560, 560],
  'img/z-4.webp': [560, 560],
};
const list = [null], ids = {};
export function picture(src) {
  if (!PICS[src]) return null;
  if (!ids[src]) { ids[src] = list.length; list.push({ src, w: PICS[src][0], h: PICS[src][1], img: null, wait: new Set() }); }
  return { id: ids[src], w: PICS[src][0], h: PICS[src][1] };
}
// The image itself, or null while it loads; `again` runs once it arrives.
export function loaded(id, again) {
  const p = list[id];
  if (!p.img) { p.img = new Image(); p.img.onload = () => { p.ok = true; p.wait.forEach(f => f()); p.wait.clear(); }; p.img.src = p.src; }
  if (p.ok) return p.img;
  if (again) p.wait.add(again);
  return null;
}
