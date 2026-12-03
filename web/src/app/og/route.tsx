// Ảnh OG 1200×630 render bằng code (next/og) — hiện khi share link lên Zalo/Facebook/Google.
// /og?t=<tiêu đề>&s=<dòng phụ>. Font Be Vietnam Pro lấy từ public/fonts (đủ dấu tiếng Việt).
import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

export const runtime = 'nodejs';

const font = (f: string) => readFile(path.join(process.cwd(), 'public/fonts', f));
const fontsP = Promise.all([font('BeVietnamPro-800.ttf'), font('BeVietnamPro-600.ttf')]);

const NAVY = '#1E3A8A';
const CHIPS = ['Tràn lề 3mm', 'Vạch cắt', 'CMYK', 'Chữ outline', 'Nhận đơn lẻ'];

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const t = (q.get('t') || 'Thiết kế & đặt in online').slice(0, 80);
  const s = (q.get('s') || 'Xuất file in chuẩn miễn phí').slice(0, 110);
  const [w800, w600] = await fontsP;
  const big = t.length > 34 ? 64 : t.length > 22 ? 76 : 92;

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: '#F7F8FB', fontFamily: 'BVP', padding: 64 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 52, height: 52, borderRadius: 14, background: NAVY, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 34, fontWeight: 800 }}>m</div>
          <div style={{ fontSize: 36, fontWeight: 800, color: NAVY, letterSpacing: -1 }}>mivy</div>
          <div style={{ marginLeft: 'auto', fontSize: 24, fontWeight: 600, color: '#64748B' }}>mivy.vn</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', marginTop: 'auto', marginBottom: 'auto' }}>
          <div style={{ fontSize: big, fontWeight: 800, color: '#0F172A', lineHeight: 1.08, letterSpacing: -2 }}>{t}</div>
          <div style={{ fontSize: 34, fontWeight: 600, color: '#475569', marginTop: 22, lineHeight: 1.3 }}>{s}</div>
        </div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          {CHIPS.map((c) => (
            <div key={c} style={{ display: 'flex', fontSize: 24, fontWeight: 600, color: NAVY, background: '#EAF0FB', borderRadius: 999, padding: '10px 22px' }}>{c}</div>
          ))}
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: 'BVP', data: w800, weight: 800, style: 'normal' },
        { name: 'BVP', data: w600, weight: 600, style: 'normal' },
      ],
      headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=604800, immutable' },
    },
  );
}
