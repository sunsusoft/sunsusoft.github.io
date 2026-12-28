// index.js: 글 안의 그림 이름과 파일을 잇습니다. 필요한 파일만 내려받습니다.
const at = { mech: ['gear', 'involute', 'overhang', 'facets', 'bend', 'steps', 'stand', 'gcode'], plan: ['measure', 'snap', 'area', 'scale', 'shx'], docs: ['hwpx', 'units', 'serial', 'bits', 'jamo', 'wrap', 'magic'], scan: ['flatten', 'threshold', 'redact', 'privacy'], net: ['echo', 'finger'], nature: ['wave', 'leaves', 'tree'], think: ['delay', 'allow', 'undo', 'crossing', 'license'], lite: ['lite'] };
const file = { mech: () => import('./mech.js'), plan: () => import('./plan.js'), docs: () => import('./docs.js'), scan: () => import('./scan.js'), net: () => import('./net.js'), nature: () => import('./nature.js'), think: () => import('./think.js'), lite: () => import('./lite.js') };
export const names = Object.values(at).flat();
export async function mount(el, name) { const f = Object.keys(at).find(k => at[k].includes(name)); if (!f) throw Error('그림이 없습니다: ' + name); return (await file[f]())[name](el); }
