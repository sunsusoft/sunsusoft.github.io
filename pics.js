// pics.js: every picture on the site with its natural size, so litehtml can lay out before anything downloads.
export const PICS = {
  'img/3d-bearing.webp': [480, 360],
  'img/3d-box.webp': [480, 360],
  'img/3d-crank.webp': [480, 360],
  'img/3d-gears.webp': [480, 360],
  'img/3d-lamp.webp': [480, 360],
  'img/3d-mug.webp': [480, 360],
  'img/3d-sheet.webp': [480, 360],
  'img/3d-shelf.webp': [480, 360],
  'img/3d-stand.webp': [480, 360],
  'img/3d-wide.webp': [1440, 720],
  'img/cad-3d.webp': [1440, 630],
  'img/cad-edit.webp': [480, 694],
  'img/cad-markup.webp': [480, 694],
  'img/cad-measure.webp': [480, 694],
  'img/cad-pdf.webp': [480, 694],
  'img/cad-view.webp': [480, 694],
  'img/cad-wide.webp': [1440, 630],
  'img/cad-xref.webp': [480, 694],
  'img/office-docx.webp': [480, 800],
  'img/office-hwp-view.webp': [480, 800],
  'img/office-hwp.webp': [480, 800],
  'img/office-pdf-view.webp': [480, 800],
  'img/office-pdf.webp': [480, 800],
  'img/office-pptx.webp': [480, 800],
  'img/office-wide.webp': [1440, 760],
  'img/office-xlsx.webp': [480, 800],
  'img/logo-light.svg': [304, 92],
  'img/logo-dark.svg': [304, 92],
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
