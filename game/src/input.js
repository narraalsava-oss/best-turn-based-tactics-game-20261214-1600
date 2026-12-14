// input.js — mouse + keyboard, mapped into the 1280×800 canvas, dispatched to S.act.
import { S, BX, BY, TILE, W, H } from './state.js';

export function attachInput(canvas) {
  const toGame = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * 1280 / r.width, y: (e.clientY - r.top) * 800 / r.height };
  };
  canvas.addEventListener('mousemove', (e) => {
    const p = toGame(e); S.mouse = p;
    const tx = Math.floor((p.x - BX) / TILE), ty = Math.floor((p.y - BY) / TILE);
    if (S.screen === 'battle' && tx >= 0 && ty >= 0 && tx < W && ty < H) S.act.hoverTile(tx, ty);
    else { S.hover = null; }
  });
  canvas.addEventListener('click', (e) => {
    const p = toGame(e); S.mouse = p;
    const btn = [...(S.buttons || [])].reverse().find(b => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
    if (btn) { if (!btn.disabled) S.act.clickButton(btn.id, btn.data); return; }
    if (S.screen !== 'battle') return;
    const tx = Math.floor((p.x - BX) / TILE), ty = Math.floor((p.y - BY) / TILE);
    if (tx >= 0 && ty >= 0 && tx < W && ty < H) { S.cursor = { x: tx, y: ty }; S.act.clickTile(tx, ty); }
  });
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (['arrowup','arrowdown','arrowleft','arrowright','tab',' '].includes(k)) e.preventDefault();
    S.act.key(k, e.shiftKey);
  });
}
