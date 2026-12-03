'use client';
// Tem nhãn 3D: tem decal cắt đúng hình (alpha của artwork Satori), phủ bóng, dán lên sản phẩm thật:
// 1 hũ thuỷ tinh (tem quấn cong theo thân), 1 hộp kraft (tem dán phẳng trên nắp), 1 con nằm rời trên bàn.
// Đạo cụ co theo cỡ tem → bố cục ổn định từ 4cm tới 10cm.

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { S, canvasTex, type Builder } from './mockup3d';
import { sticker, type Tex } from './sticker-3d';
import { svgDataUrl, type LabelOut } from './label-templates';

// artwork Satori (nền trong suốt ngoài hình cắt) → texture mặt trước + mặt sau giấy keo trắng đúng hình
async function labelTex(svg: string, w: number, h: number, aniso: number): Promise<Tex> {
  const im = new Image();
  im.src = svgDataUrl(svg);
  await im.decode();
  const pw = Math.min(2048, Math.max(1024, Math.round(Math.max(w, h) * 24)));
  const W = w >= h ? pw : Math.round((pw * w) / h), H = w >= h ? Math.round((pw * h) / w) : pw;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  c.getContext('2d')!.drawImage(im, 0, 0, W, H);
  const m = document.createElement('canvas'); m.width = 256; m.height = Math.max(4, Math.round((256 * H) / W));
  const g = m.getContext('2d')!;
  g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, m.width, m.height);
  g.globalCompositeOperation = 'destination-in';
  g.drawImage(c, 0, 0, m.width, m.height);
  return { front: canvasTex(c, aniso), back: canvasTex(m, aniso) };
}

export function labelTagBuilder(o: { out: LabelOut | null }): Builder {
  return async (aniso) => {
    const out = o.out;
    if (!out) throw new Error('Chưa dựng xong tem');
    const tw = out.trimW, th = out.trimH;
    const L = Math.max(tw, th);
    const k = THREE.MathUtils.clamp(L / 55, 0.8, 1.7);
    const tex = await labelTex(out.svg, tw, th, aniso);
    const root = new THREE.Group();
    const R = Math.max(34 * k, tw / 2.1), Hj = Math.max(78 * k, th + 34 * k); // hũ: bán kính, cao (mm)

    // ---------- hũ thuỷ tinh (nến / mứt / mật ong), tem quấn quanh thân ----------
    {
      const jar = new THREE.Group();
      const prof: [number, number][] = [[0, 0], [R - 6, 0]];
      for (let i = 1; i <= 6; i++) { const t = (i / 6) * Math.PI / 2; prof.push([R - 6 + Math.sin(t) * 6, 6 - Math.cos(t) * 6]); }
      prof.push([R, Hj - 12], [R - 3, Hj - 6], [R - 4, Hj - 6], [R - 4, Hj]);
      const glass = new THREE.Mesh(new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r * S, y * S)), 96),
        new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', transmission: 1, thickness: 3 * S, roughness: 0.04, ior: 1.5, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03, specularIntensity: 1 }));
      // ruột: sáp nến / mứt màu kem ngà, mặt trên hơi lõm
      const fillH = Hj * 0.72;
      const wax = new THREE.Mesh(new THREE.CylinderGeometry((R - 3.2) * S, (R - 3.2) * S, (fillH - 3) * S, 72),
        new THREE.MeshPhysicalMaterial({ color: '#EFE4CC', roughness: 0.62, sheen: 0.4, sheenColor: new THREE.Color('#FFF6E4') }));
      wax.position.y = ((fillH - 3) / 2 + 3) * S;
      // nắp gỗ
      const lid = new THREE.Mesh(new THREE.CylinderGeometry((R - 1.5) * S, (R - 1.5) * S, 16 * k * S, 72),
        new THREE.MeshStandardMaterial({ color: '#B88A5A', roughness: 0.72 }));
      lid.position.y = (Hj + 8 * k - 2) * S;
      const grooves = new THREE.Mesh(new THREE.TorusGeometry((R - 1.5) * S, 0.5 * S, 8, 72), new THREE.MeshStandardMaterial({ color: '#8E6639', roughness: 0.8 }));
      grooves.rotation.x = Math.PI / 2; grooves.position.y = (Hj + 2) * S;
      for (const mm of [glass, wax, lid]) { mm.castShadow = true; mm.receiveShadow = true; }
      jar.add(wax, glass, lid, grooves);
      const rr = R + 0.25, yc = 10 + (Hj - 22) / 2, face = 0;
      jar.add(sticker(tw, th, tex, (u, v) => { const t = u / rr + face; return new THREE.Vector3(Math.sin(t) * rr, yc + v, Math.cos(t) * rr); }));
      jar.position.set(-20 * k * S, 0, 0);
      jar.rotation.y = 0.12;
      root.add(jar);
    }

    // ---------- hộp kraft, tem dán phẳng giữa nắp ----------
    {
      const bw = Math.max(96 * k, tw + 30 * k), bd = Math.max(80 * k, th + 28 * k), bh = 36 * k;
      const kraft = new THREE.MeshStandardMaterial({ color: '#C7A173', roughness: 0.86 });
      const box = new THREE.Mesh(new RoundedBoxGeometry(bw * S, bh * S, bd * S, 3, 1.6 * S), kraft);
      box.position.y = (bh / 2) * S; box.castShadow = true; box.receiveShadow = true;
      const lidLine = new THREE.Mesh(new THREE.BoxGeometry((bw + 0.6) * S, 0.8 * S, (bd + 0.6) * S), new THREE.MeshStandardMaterial({ color: '#A9845A', roughness: 0.9 }));
      lidLine.position.y = (bh - 12 * k) * S;
      const g = new THREE.Group();
      g.add(box, lidLine);
      g.add(sticker(tw, th, tex, (u, v) => new THREE.Vector3(u, bh + 0.12, -v), 8));
      g.position.set(Math.max(80 * k, R + bw / 2 - 5) * S, 0, -55 * k * S);
      g.rotation.y = -0.38;
      root.add(g);
    }

    // ---------- 1 con nằm rời trên bàn, hơi xoay ----------
    {
      const rot = 0.32, cs = Math.cos(rot), sn = Math.sin(rot);
      const loose = sticker(tw, th, tex, (u, v) => new THREE.Vector3(u * cs - v * sn, 0.12, -(u * sn + v * cs)), 8);
      loose.position.set(Math.max(60 * k, R + 20) * S, 0, (R + th / 2 + 6) * S);
      root.add(loose);
    }

    return { group: root, view: { az: 0.1, el: 0.34 }, aim: 0.38, zoom: 1.4, blob: 0 };
  };
}
