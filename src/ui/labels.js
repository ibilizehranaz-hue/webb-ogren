// 3D parçalara bağlı etiketler. İki kip:
//  'tags'  → küçük başlık etiketleri (her zaman görünür)
//  'cards' → ikon + başlık + açıklamalı kartlar, kesikli çizgiyle parçaya bağlı
import * as THREE from 'three';
import { icon } from './icons.js';
import { PARTS } from '../data/parts.js';

export class Labels {
  constructor(stage, host, svg, model) {
    this.stage = stage;
    this.host = host;
    this.svg = svg;
    this.model = model;
    this.mode = 'tags';
    this.visible = true;
    this.active = null;
    this.only = null; // dersin odak parçaları (diğerleri soluk)
    this.onSelect = null;
    this.items = PARTS.map((p) => this.make(p));
    this.center = new THREE.Vector3();
    this.tmp = new THREE.Vector3();
    stage.add(() => this.update());
  }

  make(p) {
    const tag = document.createElement('button');
    tag.className = 'tag';
    tag.textContent = p.name.toLocaleUpperCase('tr');
    tag.addEventListener('click', (e) => {
      e.stopPropagation();
      this.onSelect?.(p.id, 'tag');
    });
    tag.addEventListener('mouseenter', () => this.model.hover(p.id));
    tag.addEventListener('mouseleave', () => this.model.hover(null));

    const card = document.createElement('button');
    card.className = 'lcard';
    card.innerHTML = `<span class="lc-icon">${icon(p.icon)}</span><span class="lc-title">${p.name.toLocaleUpperCase('tr')}</span><span class="lc-text">${p.short}</span>`;
    card.addEventListener('click', (e) => {
      e.stopPropagation();
      this.onSelect?.(p.id, 'card');
    });
    card.addEventListener('mouseenter', () => this.model.hover(p.id));
    card.addEventListener('mouseleave', () => this.model.hover(null));

    const ns = 'http://www.w3.org/2000/svg';
    const line = document.createElementNS(ns, 'path');
    line.setAttribute('class', 'lead');
    const dot = document.createElementNS(ns, 'circle');
    dot.setAttribute('r', '3.5');
    dot.setAttribute('class', 'anchor-dot');
    this.svg.append(line, dot);
    this.host.append(tag, card);
    return { p, tag, card, line, dot, sx: null, sy: null, cw: 214, ch: 70 };
  }

  setMode(mode) {
    this.mode = mode;
    for (const it of this.items) {
      it.sx = it.sy = null;
    }
  }
  toggleMode() {
    this.setMode(this.mode === 'tags' ? 'cards' : 'tags');
    return this.mode;
  }
  setVisible(v) {
    this.visible = v;
  }
  setActive(id) {
    this.active = id;
  }
  setOnly(ids) {
    this.only = ids && ids.length ? new Set(ids) : null;
  }

  update() {
    const W = this.stage.w;
    const Hh = this.stage.h;
    const show = this.visible && this.mode !== 'off';
    const narrow = W < 620;
    // Model merkezi (kartları dışarı doğru itmek için)
    this.model.root.updateMatrixWorld();
    this.model.attitude.getWorldPosition(this.center);
    this.center.y += 2.5;
    const c = this.stage.project(this.center, {});

    const placed = [];
    for (const it of this.items) {
      const a = this.model.anchors[it.p.id];
      const hidden = !show || !a || (this.only && !this.only.has(it.p.id) && this.active !== it.p.id);
      if (hidden) {
        it.tag.style.display = it.card.style.display = 'none';
        it.line.style.display = it.dot.style.display = 'none';
        continue;
      }
      a.getWorldPosition(this.tmp);
      const s = this.stage.project(this.tmp, {});
      const isActive = this.active === it.p.id;
      const dim = this.only && !this.only.has(it.p.id);
      it.dot.style.display = '';
      it.dot.setAttribute('cx', s.x.toFixed(1));
      it.dot.setAttribute('cy', s.y.toFixed(1));
      it.dot.classList.toggle('active', isActive);
      it.dot.style.opacity = dim ? 0.35 : 1;

      if (this.mode === 'tags') {
        it.card.style.display = 'none';
        it.tag.style.display = '';
        it.tag.classList.toggle('active', isActive);
        it.tag.classList.toggle('dim', !!dim && !isActive);
        const side = s.x >= c.x ? 1 : -1;
        const tw = it.tag.offsetWidth || 90;
        const tx = s.x + side * (tw / 2 + 16);
        const ty = s.y - 16;
        it.tag.style.transform = `translate(${(tx - tw / 2).toFixed(1)}px, ${(ty - 11).toFixed(1)}px)`;
        it.line.style.display = '';
        it.line.setAttribute('d', `M${s.x},${s.y} L${s.x + side * 10},${ty} L${tx - (side * tw) / 2},${ty}`);
        it.line.classList.toggle('active', isActive);
        it.line.style.opacity = dim ? 0.3 : 1;
      } else {
        it.tag.style.display = 'none';
        it.card.style.display = '';
        it.card.classList.toggle('active', isActive);
        it.card.classList.toggle('dim', !!dim && !isActive);
        if (!it.measured) {
          it.cw = it.card.offsetWidth || 214;
          it.ch = it.card.offsetHeight || 70;
          it.measured = true;
        }
        // parçadan dışarı doğru
        let dx = s.x - c.x;
        let dy = s.y - c.y;
        const len = Math.hypot(dx, dy) || 1;
        dx /= len;
        dy /= len;
        const push = narrow ? 70 : 150;
        let x = s.x + dx * push - it.cw / 2;
        let y = s.y + dy * push * 0.75 - it.ch / 2;
        placed.push({ it, s, x, y, isActive, dim });
      }
    }

    if (this.mode === 'cards' && placed.length) {
      const top = narrow ? 8 : 86;
      const bottom = Hh - 56;
      // İki sütun: parçanın sahnedeki konumuna göre sol / sağ
      const spread = Math.min(W * 0.3, 300);
      let left = placed.filter((q) => q.s.x < c.x);
      let right = placed.filter((q) => q.s.x >= c.x);
      const byX = (a, b) => a.s.x - b.s.x;
      while (left.length - right.length > 2) {
        left.sort(byX);
        right.push(left.pop());
      }
      while (right.length - left.length > 2) {
        right.sort(byX);
        left.push(right.shift());
      }
      const column = (arr, side) => {
        arr.sort((a, b) => a.s.y - b.s.y);
        for (const q of arr) {
          q.x = side < 0 ? c.x - spread - q.it.cw : c.x + spread;
          q.x = Math.max(8, Math.min(W - q.it.cw - 8, q.x));
          q.y = q.s.y - q.it.ch / 2;
        }
        // yukarıdan aşağı çakışmaları it
        let y = top;
        for (const q of arr) {
          q.y = Math.max(q.y, y);
          y = q.y + q.it.ch + 10;
        }
        // alttan taşarsa yukarı it
        let yb = bottom;
        for (let i = arr.length - 1; i >= 0; i--) {
          const q = arr[i];
          q.y = Math.min(q.y, yb - q.it.ch);
          yb = q.y - 10;
        }
      };
      column(left, -1);
      column(right, 1);
      for (const q of placed) {
        const it = q.it;
        // yumuşak geçiş
        it.sx = it.sx == null ? q.x : it.sx + (q.x - it.sx) * 0.25;
        it.sy = it.sy == null ? q.y : it.sy + (q.y - it.sy) * 0.25;
        it.card.style.transform = `translate(${it.sx.toFixed(1)}px, ${it.sy.toFixed(1)}px)`;
        // kesikli çizgi: karttaki en yakın kenara
        const cx = Math.max(it.sx, Math.min(q.s.x, it.sx + it.cw));
        const cy = Math.max(it.sy, Math.min(q.s.y, it.sy + it.ch));
        const ex = q.s.x < it.sx ? it.sx : q.s.x > it.sx + it.cw ? it.sx + it.cw : cx;
        const ey = q.s.y < it.sy ? it.sy : q.s.y > it.sy + it.ch ? it.sy + it.ch : cy;
        it.line.style.display = '';
        it.line.setAttribute('d', `M${q.s.x},${q.s.y} L${ex},${ey}`);
        it.line.classList.toggle('active', q.isActive);
        it.line.style.opacity = q.dim ? 0.3 : 1;
      }
    }
  }
}
