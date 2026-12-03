'use client';
import { useEffect, useState } from 'react';
import { CutoutStudio } from '@/components/CutoutStudio';
import { LabelStudio } from '@/components/LabelStudio';

type Mode = 'cut' | 'label';

export default function StickerPage() {
  // ?mode=label → mở thẳng chế độ Tem nhãn (link từ catalog "Tem nhãn sản phẩm")
  const [mode, setMode] = useState<Mode>('cut');
  useEffect(() => { if (new URLSearchParams(window.location.search).get('mode') === 'label') setMode('label'); }, []);
  const pick = (m: Mode) => {
    setMode(m);
    const u = new URL(window.location.href);
    if (m === 'label') u.searchParams.set('mode', 'label'); else u.searchParams.delete('mode');
    window.history.replaceState(null, '', u);
  };
  const sw = (
    <div className="mv-seg" role="tablist" data-testid="sticker-mode">
      <button type="button" className="mv-seg-btn" data-active={mode === 'cut'} onClick={() => pick('cut')}>Sticker hình</button>
      <button type="button" className="mv-seg-btn" data-active={mode === 'label'} onClick={() => pick('label')}>Tem nhãn</button>
    </div>
  );
  return mode === 'label' ? <LabelStudio modeSwitch={sw} /> : <CutoutStudio kind="sticker" modeSwitch={sw} />;
}
