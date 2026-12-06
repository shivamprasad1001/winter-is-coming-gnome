/**
 * Cairo helpers for rendering snow piles, fairy-light wires, frosted window edges, and snowballs/snowmen
 * onto compact, dirty-checked St.DrawingArea surfaces.
 */

import Cairo from 'cairo';
import { Cfg } from './snowWorld.js';

export class SnowRenderer {
    constructor() {
        this._drawOrder = [];
    }

    destroy() {
        this._drawOrder.length = 0;
    }

    drawPile(cr, p, offsetX = 0, offsetY = 0) {
        const n = p.count;
        const baseY = p.topY - offsetY;
        let c = 0;
        while (c < n) {
            if (p.occ[c] || p.h[c] < 0.3) {
                c++;
                continue;
            }
            const start = c;
            while (c < n && !p.occ[c] && p.h[c] >= 0.3) c++;
            const end = c - 1;

            const leftX = (start > 0 && !p.occ[start - 1]
                ? p.colX(start - 1)
                : p.minX + start * Cfg.ColW) - offsetX;
            const rightX = (end + 1 < n && !p.occ[end + 1]
                ? p.colX(end + 1)
                : p.minX + (end + 1) * Cfg.ColW) - offsetX;

            // Shadow 1.5px below edge
            cr.setSourceRGBA(0.70, 0.78, 0.92, 0.9);
            cr.rectangle(leftX, baseY, rightX - leftX, 1.5);
            cr.fill();

            // Snow mound
            cr.setSourceRGBA(1, 1, 1, 0.97);
            cr.newPath();
            cr.moveTo(leftX, baseY);
            if (start > 0 && !p.occ[start - 1]) {
                cr.lineTo(p.colX(start - 1) - offsetX, baseY - p.h[start - 1]);
            }
            for (let i = start; i <= end; i++) {
                cr.lineTo(p.colX(i) - offsetX, baseY - p.h[i]);
            }
            if (end + 1 < n && !p.occ[end + 1]) {
                cr.lineTo(p.colX(end + 1) - offsetX, baseY - p.h[end + 1]);
            }
            cr.lineTo(rightX, baseY);
            cr.closePath();
            cr.fill();
        }
    }

    drawWire(cr, ls, offsetX = 0, offsetY = 0) {
        if (!ls || ls.wire.length < 2) return;
        cr.save();
        cr.setLineCap(Cairo.LineCap.ROUND);
        cr.setLineWidth(1.2);
        cr.setSourceRGBA(0.12, 0.12, 0.12, 0.85);

        let drawing = false;
        for (let i = 0; i < ls.wire.length; i++) {
            const pt = ls.wire[i];
            if (pt.hidden) {
                if (drawing) {
                    cr.stroke();
                    drawing = false;
                }
                continue;
            }
            if (!drawing) {
                cr.newPath();
                cr.moveTo(pt.x - offsetX, pt.y - offsetY);
                drawing = true;
            } else {
                cr.lineTo(pt.x - offsetX, pt.y - offsetY);
            }
        }
        if (drawing) cr.stroke();
        cr.restore();
    }

    _drawRoundedRect(cr, cx, cy, hw, hh, radius, angle, ox, oy, r, g, b) {
        cr.save();
        cr.translate(ox, oy);
        cr.rotate(angle);
        cr.translate(cx - ox, cy - oy);
        const x = -hw;
        const y = -hh;
        const w = hw * 2;
        const h = hh * 2;
        const rad = Math.min(radius, hw, hh);
        cr.newPath();
        cr.arc(x + rad, y + rad, rad, Math.PI, Math.PI * 1.5);
        cr.arc(x + w - rad, y + rad, rad, Math.PI * 1.5, 0);
        cr.arc(x + w - rad, y + h - rad, rad, 0, Math.PI * 0.5);
        cr.arc(x + rad, y + h - rad, rad, Math.PI * 0.5, Math.PI);
        cr.closePath();
        cr.setSourceRGBA(r, g, b, 1);
        cr.fill();
        cr.restore();
    }

    _drawHead(cr, cx, cy, R) {
        cr.setSourceRGBA(0.08, 0.08, 0.08, 1);
        for (const sx of [-1, 1]) {
            cr.newPath();
            cr.arc(cx + sx * R * 0.3, cy - R * 0.22, Math.max(1, R * 0.09), 0, Math.PI * 2);
            cr.fill();
        }

        cr.setSourceRGBA(0.96, 0.52, 0.13, 1);
        cr.newPath();
        cr.moveTo(cx + R * 0.02, cy - R * 0.06);
        cr.lineTo(cx + R * 0.75, cy + R * 0.04);
        cr.lineTo(cx + R * 0.02, cy + R * 0.12);
        cr.closePath();
        cr.fill();

        cr.setSourceRGBA(0.1, 0.1, 0.1, 1);
        for (let k = 0; k < 5; k++) {
            const a = Math.PI * (1.2 + 0.15 * k);
            cr.newPath();
            cr.arc(
                cx + Math.cos(a) * R * 0.42,
                cy - Math.sin(a) * R * 0.42 + R * 0.05,
                Math.max(0.7, R * 0.05),
                0,
                Math.PI * 2
            );
            cr.fill();
        }

        this._drawRoundedRect(cr, cx, cy + R * 0.83, R * 0.85, R * 0.15, R * 0.12, 0, cx, cy, 0.82, 0.16, 0.18);
        this._drawRoundedRect(cr, cx + R * 0.44, cy + R * 1.2, R * 0.14, R * 0.35, R * 0.08, 0.15, cx, cy, 0.82, 0.16, 0.18);
    }

    _drawBody(cr, cx, cy, B) {
        cr.setSourceRGBA(0.08, 0.08, 0.08, 1);
        for (let k = 0; k < 3; k++) {
            cr.newPath();
            cr.arc(cx, cy - B * (0.35 - 0.33 * k), Math.max(0.8, B * 0.07), 0, Math.PI * 2);
            cr.fill();
        }

        cr.save();
        cr.setLineCap(Cairo.LineCap.ROUND);
        cr.setLineWidth(Math.max(1.2, B * 0.09));
        cr.setSourceRGBA(0.42, 0.28, 0.16, 1);
        for (const sx of [-1, 1]) {
            cr.newPath();
            cr.moveTo(cx + sx * B * 0.85, cy - B * 0.15);
            cr.lineTo(cx + sx * B * 1.75, cy - B * 0.65);
            cr.stroke();

            cr.newPath();
            cr.moveTo(cx + sx * B * 1.4, cy - B * 0.45);
            cr.lineTo(cx + sx * B * 1.55, cy - B * 0.85);
            cr.stroke();
        }
        cr.restore();
    }

    _drawBall(cr, ball, offsetX, offsetY) {
        const cx = ball.x - offsetX;
        const cy = ball.y - offsetY;
        const R = ball.r;
        const hx = cx - 0.24 * R;
        const hy = cy - 0.28 * R;

        const grad = new Cairo.RadialGradient(hx, hy, 0, hx, hy, R * 1.35);
        grad.addColorStopRGBA(0.0, 1.0, 1.0, 1.0, 1.0);
        grad.addColorStopRGBA(0.55, 0.94, 0.96, 1.0, 1.0);
        grad.addColorStopRGBA(1.0, 0.68, 0.75, 0.88, 1.0);

        cr.newPath();
        cr.arc(cx, cy, R, 0, Math.PI * 2);
        cr.setSource(grad);
        cr.fill();

        for (const sp of ball.specks) {
            const a = sp.ang + ball.rot;
            const sx = cx + Math.cos(a) * sp.dist * R;
            const sy = cy + Math.sin(a) * sp.dist * R;
            cr.setSourceRGBA(0.66, 0.73, 0.87, sp.alpha);
            cr.newPath();
            cr.arc(sx, sy, Math.max(0.6, sp.size * R), 0, Math.PI * 2);
            cr.fill();
        }

        if (ball.decor === 1) this._drawHead(cr, cx, cy, R);
        else if (ball.decor === 2) this._drawBody(cr, cx, cy, R);
    }

    drawBalls(cr, world, offsetX = 0, offsetY = 0) {
        const order = this._drawOrder;
        order.length = 0;
        for (const b of world.balls) {
            if (!b.hidden) order.push(b);
        }
        order.sort((a, b) => {
            if (a.dragging !== b.dragging) return a.dragging ? 1 : -1;
            return b.y - a.y;
        });
        for (const b of order) {
            this._drawBall(cr, b, offsetX, offsetY);
        }
    }

    _roundRectPath(cr, x, y, w, h, r) {
        const rad = Math.min(r, w / 2, h / 2);
        cr.newPath();
        cr.arc(x + rad, y + rad, rad, Math.PI, Math.PI * 1.5);
        cr.arc(x + w - rad, y + rad, rad, Math.PI * 1.5, 0);
        cr.arc(x + w - rad, y + h - rad, rad, 0, Math.PI * 0.5);
        cr.arc(x + rad, y + h - rad, rad, Math.PI * 0.5, Math.PI);
        cr.closePath();
    }

    _drawFrostRim(cr, x0, y0, g0x, g0y, g1x, g1y, rw, rh, r = 0.92, g = 0.96, b = 1.0, alpha = 0.30) {
        const grad = new Cairo.LinearGradient(g0x, g0y, g1x, g1y);
        grad.addColorStopRGBA(0, r, g, b, alpha);
        grad.addColorStopRGBA(0.35, r, g, b, alpha * 0.4);
        grad.addColorStopRGBA(1, r, g, b, 0);
        cr.setSource(grad);
        cr.rectangle(x0, y0, rw, rh);
        cr.fill();
    }

    _drawCornerBloom(cr, cx, cy, D, clipX, clipY, clipW, clipH, alpha = 0.34) {
        const bloom = new Cairo.RadialGradient(cx, cy, 0, cx, cy, D);
        bloom.addColorStopRGBA(0, 0.95, 0.98, 1.0, alpha);
        bloom.addColorStopRGBA(0.45, 0.95, 0.98, 1.0, alpha * 0.38);
        bloom.addColorStopRGBA(1, 0.95, 0.98, 1.0, 0);
        cr.setSource(bloom);
        const rx = Math.max(clipX, cx - D);
        const ry = Math.max(clipY, cy - D);
        const rr = Math.min(clipX + clipW, cx + D);
        const rb = Math.min(clipY + clipH, cy + D);
        if (rr > rx && rb > ry) {
            cr.rectangle(rx, ry, rr - rx, rb - ry);
            cr.fill();
        }
    }

    _clearFrostOcclusion(cr, f, sx, sy) {
        if (f.occ.length === 0) return;
        cr.setOperator(Cairo.Operator.CLEAR);
        for (const o of f.occ) {
            cr.rectangle(o.l - sx, o.t - sy, o.r - o.l, o.b - o.t);
        }
        cr.fill();
    }

    _drawIciclesPath(cr, f) {
        const ic = f.icicles;
        for (let i = 0; i < ic.length; i += 4) {
            const x = ic[i];
            const w = ic[i + 1];
            const len = ic[i + 2];
            cr.newPath();
            cr.moveTo(x - w / 2, -1);
            cr.curveTo(x - w / 2, len * 0.45, x - w * 0.12, len * 0.8, x, len);
            cr.curveTo(x + w * 0.12, len * 0.8, x + w / 2, len * 0.45, x + w / 2, -1);
            cr.closePath();
            const g = new Cairo.LinearGradient(0, 0, 0, len);
            g.addColorStopRGBA(0, 0.82, 0.93, 1.0, 0.62);
            g.addColorStopRGBA(1, 0.92, 0.97, 1.0, 0.22);
            cr.setSource(g);
            cr.fill();

            // Soft highlight down one side, and a tiny drop on some tips.
            cr.setLineCap(Cairo.LineCap.ROUND);
            cr.setLineWidth(0.8);
            cr.setSourceRGBA(1, 1, 1, 0.55);
            cr.newPath();
            cr.moveTo(x - w * 0.18, 1);
            cr.lineTo(x - w * 0.1, len * 0.7);
            cr.stroke();
            if (ic[i + 3] > 0) {
                cr.setSourceRGBA(0.9, 0.96, 1.0, 0.5);
                cr.newPath();
                cr.arc(x, len + 2.6, 1.2, 0, Math.PI * 2);
                cr.fill();
            }
        }
    }

    /**
     * Draw all frost for a single window (edges, corner blooms, grain, optional crystal ferns,
     * static glints, and optional hanging icicles) in window-local coordinates, then erase
     * overlapping windows. Drawn once at full strength; fade-in is driven by actor opacity.
     * style: 'frosted' | 'crystalline' | 'blizzard'.
     */
    drawFrostWindow(cr, f, drawIcicles = true, style = 'frosted') {
        const D = Cfg.FrostDepth;
        const isCrystal = style === 'crystalline';
        const isBlizzard = style === 'blizzard';
        const band = isBlizzard ? 26 : (isCrystal ? 14 : 16);
        const rimAlpha = isBlizzard ? 0.44 : (isCrystal ? 0.24 : 0.30);
        const rimR = isCrystal ? 0.80 : (isBlizzard ? 0.96 : 0.92);
        const rimG = isCrystal ? 0.93 : (isBlizzard ? 0.98 : 0.96);
        const bloomAlpha = isBlizzard ? 0.48 : (isCrystal ? 0.26 : 0.34);
        const grainScale = isBlizzard ? 1.35 : (isCrystal ? 0.85 : 1.0);

        cr.save();
        this._roundRectPath(cr, 0, 0, f.w, f.h, Cfg.FrostRadius);
        cr.clip();

        // Frosted-glass rims along all four edges.
        this._drawFrostRim(cr, 0, 0, 0, 0, 0, band, f.w, band, rimR, rimG, 1.0, rimAlpha);
        this._drawFrostRim(cr, 0, f.h - band, 0, f.h, 0, f.h - band, f.w, band, rimR, rimG, 1.0, rimAlpha);
        this._drawFrostRim(cr, 0, 0, 0, 0, band, 0, band, f.h, rimR, rimG, 1.0, rimAlpha);
        this._drawFrostRim(cr, f.w - band, 0, f.w, 0, f.w - band, 0, band, f.h, rimR, rimG, 1.0, rimAlpha);

        // Soft bloom in the window's four corners.
        for (const cx of [0, f.w]) {
            for (const cy of [0, f.h]) {
                this._drawCornerBloom(cr, cx, cy, D, 0, 0, f.w, f.h, bloomAlpha);
            }
        }

        // Fine grain across all four edges, batched by brightness bucket.
        const ox = [0, 0, 0, f.w - D];
        const oy = [0, f.h - D, 0, 0];
        const bucketAlpha = isBlizzard
            ? [0.16, 0.30, 0.48, 0.72]
            : [0.10, 0.20, 0.34, 0.55];
        for (let b = 0; b < 4; b++) {
            cr.setSourceRGBA(0.95, 0.98, 1.0, bucketAlpha[b]);
            cr.newPath();
            let any = false;
            for (let side = 0; side < 4; side++) {
                const dots = f.dots[side];
                const dx = ox[side];
                const dy = oy[side];
                for (let i = 0; i < dots.length; i += 4) {
                    if (dots[i + 3] !== b) continue;
                    const size = dots[i + 2] * grainScale;
                    cr.rectangle(dx + dots[i] - size / 2, dy + dots[i + 1] - size / 2, size, size);
                    any = true;
                }
            }
            if (any) cr.fill();
        }

        // Faceted ice crystal ferns growing inward for the 'crystalline' style.
        if (isCrystal && f.crystals && f.crystals.length > 0) {
            cr.save();
            cr.setLineCap(Cairo.LineCap.ROUND);
            cr.setLineWidth(1.0);
            cr.setSourceRGBA(0.86, 0.95, 1.0, 0.48);
            cr.newPath();
            const segs = f.crystals;
            for (let i = 0; i < segs.length; i += 4) {
                cr.moveTo(segs[i], segs[i + 1]);
                cr.lineTo(segs[i + 2], segs[i + 3]);
            }
            cr.stroke();
            cr.restore();
        }

        // Static glints baked into the cached frost layer.
        const glints = f.glints;
        for (let i = 0; i < glints.length; i += 5) {
            const size = glints[i + 2] * (isBlizzard ? 1.15 : 1.0);
            cr.save();
            cr.translate(glints[i] - size / 2, glints[i + 1] - size / 2);
            this.drawGlint(cr, size);
            cr.restore();
        }
        cr.restore();

        if (drawIcicles && f.icicles.length > 0) {
            cr.save();
            cr.translate(0, f.h);
            this._drawIciclesPath(cr, f);
            cr.restore();
        }

        cr.save();
        this._clearFrostOcclusion(cr, f, f.l, f.t);
        cr.restore();
    }

    /**
     * Draw one edge strip of a window's frost. side: 0 top, 1 bottom, 2 left, 3 right.
     */
    drawFrostSide(cr, f, side) {
        const D = Cfg.FrostDepth;
        const horiz = side < 2;
        const sw = horiz ? f.w : D;
        const sh = horiz ? D : f.h;
        const ox = side === 3 ? D - f.w : 0;
        const oy = side === 1 ? D - f.h : 0;
        const sx = f.l + (side === 3 ? f.w - D : 0);
        const sy = f.t + (side === 1 ? f.h - D : 0);

        cr.save();
        this._roundRectPath(cr, ox, oy, f.w, f.h, Cfg.FrostRadius);
        cr.clip();

        const band = 16;
        if (side === 0) this._drawFrostRim(cr, 0, 0, 0, 0, 0, band, sw, band);
        else if (side === 1) this._drawFrostRim(cr, 0, D - band, 0, D, 0, D - band, sw, band);
        else if (side === 2) this._drawFrostRim(cr, 0, 0, 0, 0, band, 0, band, sh);
        else this._drawFrostRim(cr, D - band, 0, D, 0, D - band, 0, band, sh);

        if (horiz) {
            const cy = side === 0 ? 0 : D;
            for (const cx of [0, f.w]) {
                this._drawCornerBloom(cr, cx, cy, D, 0, 0, sw, sh);
            }
        }

        const dots = f.dots[side];
        const bucketAlpha = [0.10, 0.20, 0.34, 0.55];
        for (let b = 0; b < 4; b++) {
            cr.setSourceRGBA(0.95, 0.98, 1.0, bucketAlpha[b]);
            cr.newPath();
            let any = false;
            for (let i = 0; i < dots.length; i += 4) {
                if (dots[i + 3] !== b) continue;
                const size = dots[i + 2];
                cr.rectangle(dots[i] - size / 2, dots[i + 1] - size / 2, size, size);
                any = true;
            }
            if (any) cr.fill();
        }

        this._clearFrostOcclusion(cr, f, sx, sy);
        cr.restore();
    }

    /**
     * Icicles hanging from the bottom edge. The strip is f.w wide and starts at the window's
     * bottom edge (y = 0), so window-local x maps straight onto the strip.
     */
    drawIcicles(cr, f) {
        cr.save();
        this._drawIciclesPath(cr, f);
        this._clearFrostOcclusion(cr, f, f.l, f.t + f.h);
        cr.restore();
    }

    /** A small four-point sparkle with a soft halo, drawn into a size x size square. */
    drawGlint(cr, size) {
        const c = size / 2;
        const halo = new Cairo.RadialGradient(c, c, 0, c, c, c);
        halo.addColorStopRGBA(0, 1, 1, 1, 0.5);
        halo.addColorStopRGBA(1, 1, 1, 1, 0);
        cr.setSource(halo);
        cr.rectangle(0, 0, size, size);
        cr.fill();

        cr.setLineCap(Cairo.LineCap.ROUND);
        cr.setLineWidth(0.9);
        cr.setSourceRGBA(1, 1, 1, 0.9);
        cr.newPath();
        cr.moveTo(c, 0.5);
        cr.lineTo(c, size - 0.5);
        cr.moveTo(0.5, c);
        cr.lineTo(size - 0.5, c);
        cr.stroke();
        cr.newPath();
        cr.arc(c, c, 1.1, 0, Math.PI * 2);
        cr.fill();
    }

    renderWorld(cr, world) {
        for (const p of world.piles.values()) this.drawPile(cr, p, 0, 0);
        if (world.ground) this.drawPile(cr, world.ground, 0, 0);
        for (const ls of world.lights.values()) this.drawWire(cr, ls, 0, 0);
        for (const f of world.frost.values()) {
            cr.save();
            cr.translate(f.l, f.t);
            this.drawFrostWindow(cr, f, true, world.frostStyle);
            cr.restore();
        }
        this.drawBalls(cr, world, 0, 0);
    }
}
