// Bài hướng dẫn /huong-dan/[slug] — data-driven như landingNiches.
// Thêm 1 bài = thêm 1 object, không đụng UI. Nội dung bám đúng kẽ hở ngành in:
// file khách mang tới xưởng hay sai (thiếu bleed, RGB, chữ chưa outline, DPI thấp).

export type GuideBlock =
  | { type: 'p'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: string[] }
  | { type: 'table'; head: string[]; rows: string[][] }
  | { type: 'tip'; text: string };

export type GuideSection = { h2: string; blocks: GuideBlock[] };
export type GuideLink = { href: string; label: string };
export type GuideFaq = { q: string; a: string };

export type Guide = {
  slug: string;
  title: string;
  /** Mô tả ngắn dưới H1 + thẻ ở trang index */
  excerpt: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  /** ISO date */
  published: string;
  updated: string;
  readMinutes: number;
  sections: GuideSection[];
  faqs: GuideFaq[];
  /** Studio / landing liên quan — link nội bộ */
  related: GuideLink[];
  /** CTA chính cuối bài */
  cta: GuideLink;
};

export const GUIDES: Guide[] = [
  {
    slug: 'file-in-chuan-la-gi',
    title: 'File in chuẩn là gì? 6 điểm xưởng in kiểm tra trước khi nhận file',
    excerpt:
      'Vì sao file đẹp trên màn hình nhưng xưởng vẫn trả về bắt sửa: khổ, tràn lề, vùng an toàn, hệ màu, độ phân giải và font chữ.',
    metaTitle: 'File in chuẩn là gì? 6 điểm cần kiểm tra trước khi gửi xưởng | Mivy',
    metaDescription:
      'File in chuẩn cần đúng khổ, có tràn lề 2–3mm, vùng an toàn, hệ màu CMYK, ảnh 300 DPI và chữ đã outline. Checklist kiểm tra file trước khi gửi xưởng in.',
    keywords: ['file in chuẩn', 'chuẩn bị file in', 'file in ấn', 'kiểm tra file in', 'file pdf in ấn'],
    published: '2026-11-29',
    updated: '2026-11-29',
    readMinutes: 6,
    sections: [
      {
        h2: 'File in chuẩn khác gì file đăng mạng?',
        blocks: [
          {
            type: 'p',
            text: 'Ảnh đăng Facebook chỉ cần đẹp trên màn hình. File in thì phải qua máy in, máy cắt, máy bế — nên ngoài nội dung còn cần thông tin kỹ thuật để xưởng in ra đúng kích thước, đúng màu và cắt không phạm vào chữ.',
          },
          {
            type: 'p',
            text: 'Phần lớn file khách tự làm mang tới xưởng đều thiếu ít nhất một trong các điểm dưới đây. Hậu quả thường gặp: viền trắng ở mép, chữ sát mép bị xén mất, màu in ra xỉn hơn màn hình, ảnh vỡ hạt.',
          },
        ],
      },
      {
        h2: '6 điểm xưởng in kiểm tra',
        blocks: [
          {
            type: 'ol',
            items: [
              'Đúng khổ thành phẩm: file 9×5.5cm cho card visit, không phải "ảnh vuông rồi xưởng tự co".',
              'Có tràn lề (bleed) 2–3mm mỗi cạnh: nền và ảnh kéo dài ra ngoài đường cắt.',
              'Có vùng an toàn: chữ, logo cách đường cắt ít nhất 3mm.',
              'Hệ màu CMYK: màu đã được quy đổi sang 4 màu mực in, không để RGB.',
              'Độ phân giải ảnh ≥ 300 DPI ở kích thước in thật.',
              'Chữ đã outline (chuyển thành đường vẽ) hoặc nhúng font — tránh lỗi font tiếng Việt khi mở ở máy xưởng.',
            ],
          },
          {
            type: 'tip',
            text: 'Với sản phẩm cần bế (sticker theo hình, hộp giấy), file còn cần thêm đường bế (vạch cắt) nằm trên một lớp riêng.',
          },
        ],
      },
      {
        h2: 'Nên gửi file định dạng gì?',
        blocks: [
          {
            type: 'ul',
            items: [
              'PDF in ấn (PDF/X): tốt nhất — giữ vector, màu, tràn lề và vạch cắt.',
              'AI / EPS: xưởng quen dùng, nhớ outline chữ trước khi gửi.',
              'PNG / JPG: chỉ dùng khi ảnh đủ 300 DPI ở khổ in và đã có tràn lề.',
            ],
          },
          {
            type: 'p',
            text: 'Tránh gửi ảnh chụp màn hình, file nén qua Zalo/Messenger (bị giảm chất lượng) hoặc file Word.',
          },
        ],
      },
      {
        h2: 'Làm file in chuẩn khi không biết thiết kế',
        blocks: [
          {
            type: 'p',
            text: 'Các studio trên Mivy dựng sẵn khổ, tràn lề, vùng an toàn và vạch cắt theo từng sản phẩm. Bạn chỉ chọn mẫu, điền nội dung rồi tải file in — chữ được render bằng code nên tiếng Việt có dấu luôn đúng.',
          },
        ],
      },
    ],
    faqs: [
      {
        q: 'File Canva có phải file in chuẩn không?',
        a: 'Chưa chắc. Canva có tuỳ chọn "PDF Print" kèm vạch cắt và tràn lề, nhưng file vẫn ở hệ RGB và phụ thuộc bạn có kéo nền ra vùng tràn lề hay không. Nên gửi xưởng kiểm tra trước khi in số lượng.',
      },
      {
        q: 'Xưởng có tự sửa file giúp không?',
        a: 'Nhiều xưởng có sửa nhưng tính phí, hoặc chỉ in đúng file bạn đưa. Lỗi do file thì thường bạn chịu.',
      },
      {
        q: 'DPI là gì, 72 DPI có in được không?',
        a: 'DPI là số điểm ảnh trên mỗi inch khi in. 72 DPI chỉ dùng cho màn hình — in ra sẽ mờ, vỡ hạt. Ảnh in nên đạt 300 DPI ở kích thước thật.',
      },
    ],
    related: [
      { href: '/huong-dan/bleed-tran-le-la-gi', label: 'Bleed (tràn lề) là gì?' },
      { href: '/huong-dan/cmyk-va-rgb-khi-in', label: 'CMYK và RGB khi in' },
      { href: '/studio/cardvisit', label: 'Thiết kế card visit có tràn lề sẵn' },
      { href: '/studio/print-custom', label: 'Gửi file sẵn để Mivy kiểm tra' },
    ],
    cta: { href: '/studio/templates', label: 'Chọn mẫu, xuất file in chuẩn' },
  },
  {
    slug: 'bleed-tran-le-la-gi',
    title: 'Bleed (tràn lề) là gì? Vì sao file in cần thêm 2–3mm mỗi cạnh',
    excerpt:
      'Giải thích tràn lề, đường cắt và vùng an toàn bằng ví dụ card visit — cách tính kích thước file có bleed.',
    metaTitle: 'Bleed là gì? Tràn lề 2–3mm và vùng an toàn khi in | Mivy',
    metaDescription:
      'Bleed (tràn lề) là phần nền kéo dài 2–3mm ra ngoài đường cắt để tránh viền trắng khi xén. Cách tính khổ file có bleed và vùng an toàn cho card visit, thiệp, tem.',
    keywords: ['bleed là gì', 'tràn lề là gì', 'lề xén', 'vùng an toàn khi in', 'bleed 3mm'],
    published: '2026-11-29',
    updated: '2026-11-29',
    readMinutes: 5,
    sections: [
      {
        h2: 'Bleed là gì?',
        blocks: [
          {
            type: 'p',
            text: 'Bleed (tràn lề, lề xén) là phần hình nền được kéo dài ra ngoài đường cắt thành phẩm, thường 2–3mm mỗi cạnh. Phần này sẽ bị xén bỏ sau khi in.',
          },
          {
            type: 'p',
            text: 'Máy cắt giấy luôn lệch một chút — chừng 0.5–1mm. Nếu nền chỉ vừa khít đường cắt, chỗ lệch sẽ lộ ra viền trắng mỏng ở mép. Có bleed thì dao cắt lệch vào đâu cũng vẫn là màu nền.',
          },
        ],
      },
      {
        h2: 'Ba đường cần nhớ: tràn lề, đường cắt, vùng an toàn',
        blocks: [
          {
            type: 'table',
            head: ['Đường', 'Vị trí', 'Đặt gì'],
            rows: [
              ['Tràn lề (bleed)', 'Ngoài đường cắt 2–3mm', 'Chỉ nền, ảnh nền kéo dài ra'],
              ['Đường cắt (trim)', 'Đúng khổ thành phẩm', 'Không đặt gì sát đường này'],
              ['Vùng an toàn (safe)', 'Trong đường cắt ≥ 3mm', 'Chữ, logo, số điện thoại'],
            ],
          },
        ],
      },
      {
        h2: 'Cách tính khổ file có bleed',
        blocks: [
          {
            type: 'p',
            text: 'Khổ file = khổ thành phẩm + 2 × bleed mỗi chiều. Ví dụ card visit 90×55mm, bleed 2mm → file 94×59mm. Thiệp 120×170mm, bleed 3mm → file 126×176mm.',
          },
          {
            type: 'tip',
            text: 'Hỏi xưởng dùng bleed bao nhiêu trước khi làm. Xưởng offset hay dùng 3mm, xưởng in nhanh/kỹ thuật số nhiều nơi chấp nhận 2mm.',
          },
        ],
      },
      {
        h2: 'Lỗi hay gặp',
        blocks: [
          {
            type: 'ul',
            items: [
              'Kéo giãn cả thiết kế cho to thêm 3mm thay vì chỉ kéo nền — chữ bị lệch khỏi vùng an toàn.',
              'Viền khung trang trí đặt sát đường cắt — cắt lệch là viền dày mỏng không đều.',
              'Xuất PDF nhưng quên tick "bao gồm bleed" — file mất phần tràn lề.',
            ],
          },
          {
            type: 'p',
            text: 'Studio trên Mivy tự thêm tràn lề và vạch cắt khi xuất file in, nền mẫu đã kéo sẵn ra vùng bleed.',
          },
        ],
      },
    ],
    faqs: [
      {
        q: 'Sticker bế theo hình có cần bleed không?',
        a: 'Có. Nền phải tràn ra ngoài đường bế 1.5–2mm, vì dao bế cũng lệch như dao cắt.',
      },
      {
        q: 'Thiết kế nền trắng có cần bleed không?',
        a: 'Nếu mép hoàn toàn trắng thì không lộ lỗi, nhưng vẫn nên để khổ file có bleed để xưởng xếp bài đúng.',
      },
      {
        q: 'Vạch cắt (crop marks) có bắt buộc không?',
        a: 'Không bắt buộc với mọi xưởng nhưng nên có — giúp thợ căn dao chính xác, nhất là khi in nhiều con trên một tờ.',
      },
    ],
    related: [
      { href: '/huong-dan/file-in-chuan-la-gi', label: 'File in chuẩn là gì?' },
      { href: '/huong-dan/kich-thuoc-thiep-cuoi', label: 'Kích thước thiệp cưới phổ biến' },
      { href: '/studio/cardvisit', label: 'Thiết kế card visit' },
      { href: '/in/card-visit', label: 'In card visit số lượng ít' },
    ],
    cta: { href: '/studio/cardvisit', label: 'Thử thiết kế card visit có bleed sẵn' },
  },
  {
    slug: 'cmyk-va-rgb-khi-in',
    title: 'CMYK và RGB khác gì? Vì sao in ra màu xỉn hơn màn hình',
    excerpt:
      'Màn hình phát sáng (RGB), giấy in hấp thụ mực (CMYK). Hiểu khác biệt để chọn màu không bị lệch khi in.',
    metaTitle: 'CMYK và RGB khác nhau thế nào khi in? Tránh in lệch màu | Mivy',
    metaDescription:
      'Vì sao màu in ra xỉn hơn màn hình: RGB là màu ánh sáng, CMYK là màu mực in. Cách chọn màu, đổi hệ màu và tránh lệch màu khi in tem, thiệp, card visit.',
    keywords: ['cmyk là gì', 'rgb và cmyk', 'in bị lệch màu', 'hệ màu in ấn', 'chuyển rgb sang cmyk'],
    published: '2026-11-29',
    updated: '2026-11-29',
    readMinutes: 5,
    sections: [
      {
        h2: 'RGB và CMYK là gì?',
        blocks: [
          {
            type: 'ul',
            items: [
              'RGB (Red, Green, Blue): màu tạo bằng ánh sáng — màn hình điện thoại, máy tính. Trộn đủ 3 màu ra trắng.',
              'CMYK (Cyan, Magenta, Yellow, Key/đen): màu tạo bằng mực trên giấy. Trộn càng nhiều càng tối.',
            ],
          },
          {
            type: 'p',
            text: 'Dải màu RGB rộng hơn CMYK. Những màu quá rực trên màn hình — xanh neon, hồng điện, cam chói — không có mực tương ứng, nên khi in sẽ bị quy về màu gần nhất và trông xỉn hơn.',
          },
        ],
      },
      {
        h2: 'Những màu hay bị lệch khi in',
        blocks: [
          {
            type: 'table',
            head: ['Trên màn hình', 'In ra thường thành'],
            rows: [
              ['Xanh dương rực (RGB 0,0,255)', 'Xanh tím, kém sáng'],
              ['Xanh lá neon', 'Xanh lá đục'],
              ['Hồng điện / cam neon', 'Hồng, cam nhạt hơn'],
              ['Đen thuần từ ảnh RGB', 'Đen hơi xám, không đậm'],
            ],
          },
        ],
      },
      {
        h2: 'Làm sao để màu in sát màn hình?',
        blocks: [
          {
            type: 'ol',
            items: [
              'Chọn màu từ đầu trong dải in được — tránh màu neon nếu không in mực pha.',
              'Chuyển file sang CMYK trước khi gửi và xem lại màu sau khi chuyển.',
              'Chữ đen nhỏ nên dùng đen 100% K, tránh đen 4 màu dễ bị nhoè viền.',
              'Đơn số lượng nhiều: xin in mẫu duyệt màu trước khi chạy cả lô.',
            ],
          },
          {
            type: 'tip',
            text: 'Màn hình mỗi máy hiển thị một kiểu. Cùng một file, điện thoại để độ sáng cao sẽ trông tươi hơn bản in nhiều.',
          },
        ],
      },
      {
        h2: 'Màu thương hiệu thì sao?',
        blocks: [
          {
            type: 'p',
            text: 'Nếu logo có màu quan trọng, nên ghi lại mã CMYK (hoặc mã Pantone nếu in mực pha) và gửi cho xưởng mỗi lần in để màu giữa các đợt in đồng đều.',
          },
        ],
      },
    ],
    faqs: [
      {
        q: 'Gửi file RGB thì xưởng có in được không?',
        a: 'In được — máy hoặc phần mềm sẽ tự chuyển sang CMYK, nhưng bạn không kiểm soát được màu ra sao. Tự chuyển trước để xem kết quả là chắc nhất.',
      },
      {
        q: 'Pantone khác CMYK thế nào?',
        a: 'Pantone là mực pha sẵn đúng một màu, in ra rất chuẩn và rực, nhưng đắt và thường chỉ dùng khi in offset số lượng lớn. CMYK trộn từ 4 màu mực cơ bản.',
      },
      {
        q: 'In thử một bản có đáng không?',
        a: 'Đáng với đơn lớn hoặc sản phẩm có màu thương hiệu quan trọng — in mẫu rẻ hơn nhiều so với in hỏng cả lô.',
      },
    ],
    related: [
      { href: '/huong-dan/file-in-chuan-la-gi', label: 'File in chuẩn là gì?' },
      { href: '/studio/brandpack', label: 'Bộ nhận diện thương hiệu' },
      { href: '/studio/sticker', label: 'Thiết kế sticker, tem nhãn' },
    ],
    cta: { href: '/studio/print-custom', label: 'Gửi file để Mivy kiểm tra màu' },
  },
  {
    slug: 'chuan-bi-file-in-sticker-be',
    title: 'Cách chuẩn bị file in sticker bế theo hình (die-cut, kiss-cut)',
    excerpt:
      'Đường bế, viền trắng quanh hình, khoảng cách giữa các con sticker và chất liệu decal — checklist trước khi gửi xưởng.',
    metaTitle: 'Cách chuẩn bị file in sticker bế: đường bế, viền, khoảng cách | Mivy',
    metaDescription:
      'Hướng dẫn chuẩn bị file in sticker bế theo hình: đường bế (CutContour), viền trắng, tràn lề, khoảng cách giữa các con, kiss-cut và die-cut, chọn decal.',
    keywords: ['file in sticker', 'sticker bế', 'đường bế sticker', 'die cut sticker', 'kiss cut', 'in sticker decal'],
    published: '2026-11-29',
    updated: '2026-11-29',
    readMinutes: 7,
    sections: [
      {
        h2: 'Sticker bế là gì?',
        blocks: [
          {
            type: 'p',
            text: 'Sticker bế là sticker được cắt theo đường viền hình (logo, nhân vật, chữ) thay vì cắt vuông. Máy bế hoặc máy cắt decal đọc đường bế trong file để cắt.',
          },
          {
            type: 'ul',
            items: [
              'Kiss-cut: chỉ cắt lớp decal, giữ lớp đế — sticker nằm trên tờ, dễ bóc, hợp in nhiều con một tờ.',
              'Die-cut: cắt đứt cả đế thành từng con rời — hợp tặng kèm đơn, dán laptop.',
            ],
          },
        ],
      },
      {
        h2: 'Checklist file sticker bế',
        blocks: [
          {
            type: 'ol',
            items: [
              'Đường bế là một đường vector khép kín, nằm trên lớp riêng, đặt tên theo quy ước của xưởng (hay dùng "CutContour").',
              'Đường bế bao ngoài hình 1.5–3mm, tạo viền (thường là viền trắng) — đừng bế sát nét vẽ.',
              'Nền/viền tràn ra ngoài đường bế 1–2mm để dao lệch không lộ mép.',
              'Bo tròn góc nhọn và bỏ chi tiết lõm quá hẹp — dao không cắt được khe dưới 1mm.',
              'Các con sticker cách nhau tối thiểu 3–5mm trên tờ.',
              'Chữ trong sticker nên cao từ 1.5–2mm trở lên để còn đọc được.',
            ],
          },
          {
            type: 'tip',
            text: 'Đường bế thường để màu spot riêng (vd magenta 100%) để máy nhận ra và không in đường này lên decal. Hỏi xưởng quy ước trước khi gửi.',
          },
        ],
      },
      {
        h2: 'Chọn decal',
        blocks: [
          {
            type: 'table',
            head: ['Loại decal', 'Hợp với'],
            rows: [
              ['Decal giấy', 'Tem dán hộp, tem cảm ơn — rẻ, không chịu nước'],
              ['Decal nhựa (PP/PVC)', 'Chai lọ, mỹ phẩm, đồ để tủ lạnh — chịu ẩm'],
              ['Decal trong', 'Dán kính, chai trong — cần mực trắng nếu có chữ trắng'],
              ['Decal vỡ', 'Tem niêm phong, bảo hành — bóc là rách'],
            ],
          },
          {
            type: 'p',
            text: 'Cán màng mờ hoặc bóng giúp sticker bền màu, chống trầy — nên dùng cho sticker cầm nắm nhiều.',
          },
        ],
      },
      {
        h2: 'Làm sticker bế nhanh trên Mivy',
        blocks: [
          {
            type: 'p',
            text: 'Studio Sticker tự tạo viền và đường bế quanh hình, thêm tràn lề và xuất file in đúng khổ. Bạn chỉ cần tải logo/ảnh hoặc chọn mẫu.',
          },
        ],
      },
    ],
    faqs: [
      {
        q: 'Ảnh PNG có làm sticker bế được không?',
        a: 'Được nếu PNG nền trong suốt và đủ độ phân giải. Đường bế sẽ được dựng theo viền hình, rồi nới ra để có viền trắng.',
      },
      {
        q: 'Vì sao sticker in xong bị lệch viền trắng?',
        a: 'Do máy in và máy cắt lệch nhau một chút. Viền trắng càng mỏng càng dễ thấy lệch — để viền từ 2mm trở lên và có tràn lề sẽ đỡ hơn nhiều.',
      },
      {
        q: 'In sticker ít có được không?',
        a: 'Được. Sticker bế bằng máy cắt decal không cần làm khuôn nên hợp đơn nhỏ.',
      },
    ],
    related: [
      { href: '/studio/sticker', label: 'Studio Sticker — tự tạo đường bế' },
      { href: '/in/sticker-shop-online', label: 'In sticker cho shop online' },
      { href: '/huong-dan/in-sticker-so-luong-it-tphcm', label: 'In sticker số lượng ít ở TP.HCM' },
      { href: '/huong-dan/bleed-tran-le-la-gi', label: 'Bleed (tràn lề) là gì?' },
    ],
    cta: { href: '/studio/sticker', label: 'Thiết kế sticker bế ngay' },
  },
  {
    slug: 'kich-thuoc-thiep-cuoi',
    title: 'Kích thước thiệp cưới phổ biến và cách chọn khổ, giấy, bao thư',
    excerpt:
      'Bảng khổ thiệp cưới thường gặp (thiệp đơn, thiệp gấp, bao thư), cách chọn giấy và lưu ý khi làm file in.',
    metaTitle: 'Kích thước thiệp cưới phổ biến — khổ thiệp, bao thư, giấy in | Mivy',
    metaDescription:
      'Tổng hợp kích thước thiệp cưới phổ biến: 10×15, 12×17, thiệp gấp 14×20, bao thư 12×18cm. Cách chọn khổ, giấy, bao thư và lưu ý file in thiệp cưới.',
    keywords: ['kích thước thiệp cưới', 'khổ thiệp cưới', 'size thiệp cưới', 'kích thước bao thư thiệp cưới', 'giấy in thiệp cưới'],
    published: '2026-11-29',
    updated: '2026-11-29',
    readMinutes: 5,
    sections: [
      {
        h2: 'Các khổ thiệp cưới thường gặp',
        blocks: [
          {
            type: 'table',
            head: ['Kiểu thiệp', 'Khổ thành phẩm', 'Ghi chú'],
            rows: [
              ['Thiệp đơn nhỏ', '10×15cm', 'Gọn, tiết kiệm, hợp tiệc thân mật'],
              ['Thiệp đơn phổ biến', '12×17cm', 'Vừa đủ chỗ thông tin hai họ'],
              ['Thiệp gấp đôi', '14×20cm (mở ra 28×20cm)', 'Mặt ngoài trang trí, trong ghi thông tin'],
              ['Thiệp dài', '10×21cm', 'Vừa bao thư DL, kiểu hiện đại'],
              ['Thiệp vuông', '15×15cm', 'Khác biệt, bao thư phải đặt riêng'],
            ],
          },
          {
            type: 'p',
            text: 'Đây là khổ hay dùng trên thị trường, mỗi xưởng có thể chênh vài mm. Chốt khổ với bao thư trước rồi mới thiết kế.',
          },
        ],
      },
      {
        h2: 'Chọn bao thư theo thiệp',
        blocks: [
          {
            type: 'p',
            text: 'Bao thư nên rộng hơn thiệp 3–5mm mỗi chiều để dễ cho vào mà không lỏng. Ví dụ thiệp 12×17cm đi với bao thư khoảng 12.5×17.5–18cm; thiệp dài 10×21cm đi với bao thư 11×22cm.',
          },
        ],
      },
      {
        h2: 'Giấy và gia công',
        blocks: [
          {
            type: 'ul',
            items: [
              'Giấy mỹ thuật (có vân, nhũ): sang, cầm chắc tay — phổ biến nhất cho thiệp cưới.',
              'Couche 300gsm cán mờ: màu ảnh rõ, giá dễ chịu.',
              'Giấy kraft: hợp phong cách mộc, rustic.',
              'Ép kim: chữ Song Hỷ, tên cô dâu chú rể nổi bật — cần file riêng lớp ép kim.',
            ],
          },
        ],
      },
      {
        h2: 'Lưu ý khi làm file thiệp cưới',
        blocks: [
          {
            type: 'ol',
            items: [
              'Thêm tràn lề 2–3mm và giữ chữ cách mép tối thiểu 3–5mm.',
              'Thiệp gấp: không đặt chữ đè lên đường gấp.',
              'Kiểm tra kỹ dấu tiếng Việt tên hai họ, ngày âm lịch, giờ đón khách.',
              'Chừa dòng trống ghi tên khách mời nếu viết tay.',
            ],
          },
          {
            type: 'tip',
            text: 'Lỗi font tiếng Việt là lỗi số 1 với thiệp cưới tự làm. Studio Thiệp trên Mivy render chữ bằng code và chuyển chữ thành đường vẽ khi xuất file in, nên dấu không bị vỡ ở máy xưởng.',
          },
        ],
      },
    ],
    faqs: [
      {
        q: 'Thiệp cưới khổ nào rẻ nhất?',
        a: 'Thiệp đơn khổ nhỏ (10×15cm) không gấp thường rẻ nhất vì xếp được nhiều con trên một tờ giấy in.',
      },
      {
        q: 'Nên in bao nhiêu thiệp cưới?',
        a: 'Đếm theo hộ gia đình chứ không theo số khách — mỗi nhà một thiệp. Cộng dư 5–10% để viết sai, mời thêm.',
      },
      {
        q: 'Thiệp vuông có khó gửi không?',
        a: 'Thiệp vuông đẹp nhưng bao thư phải làm riêng theo khổ, tốn thêm chi phí và thời gian.',
      },
    ],
    related: [
      { href: '/studio/cards', label: 'Thiết kế thiệp cưới' },
      { href: '/studio/envelope', label: 'Thiết kế bao thư' },
      { href: '/in/thiep-cuoi', label: 'In thiệp cưới số lượng ít' },
      { href: '/huong-dan/bleed-tran-le-la-gi', label: 'Bleed (tràn lề) là gì?' },
    ],
    cta: { href: '/studio/cards', label: 'Thiết kế thiệp cưới miễn phí' },
  },
  {
    slug: 'in-sticker-so-luong-it-tphcm',
    title: 'In sticker số lượng ít ở TP.HCM: chọn cách in, chất liệu và chuẩn bị file',
    excerpt:
      'In 50–500 sticker nên in kỹ thuật số hay offset, chọn decal nào, khi nào nên ghép nhiều mẫu một tờ — và cách đặt in không bị từ chối.',
    metaTitle: 'In sticker số lượng ít TP.HCM — cách chọn, chất liệu, file | Mivy',
    metaDescription:
      'Kinh nghiệm in sticker số lượng ít tại TP.HCM: in kỹ thuật số vs offset, chọn decal, ghép nhiều mẫu một tờ, chuẩn bị file bế và cách gửi yêu cầu in đơn nhỏ.',
    keywords: ['in sticker số lượng ít', 'in sticker tphcm', 'in sticker giá rẻ', 'in decal số lượng ít', 'in tem nhãn số lượng ít tphcm'],
    published: '2026-11-29',
    updated: '2026-11-29',
    readMinutes: 6,
    sections: [
      {
        h2: 'Vì sao in sticker ít hay bị từ chối?',
        blocks: [
          {
            type: 'p',
            text: 'In offset cần ra kẽm, canh màu, làm khuôn bế — chi phí cố định này lớn nên xưởng offset chỉ nhận số lượng nhiều. Đơn vài chục, vài trăm tem không đủ bù công lên máy.',
          },
        ],
      },
      {
        h2: 'In kỹ thuật số hay offset?',
        blocks: [
          {
            type: 'table',
            head: ['', 'Kỹ thuật số', 'Offset'],
            rows: [
              ['Số lượng hợp', 'Vài chục đến vài nghìn', 'Từ vài nghìn trở lên'],
              ['Chi phí cố định', 'Thấp, không cần kẽm', 'Cao (kẽm, khuôn bế)'],
              ['Bế theo hình', 'Máy cắt decal theo file, không cần khuôn', 'Thường cần khuôn bế'],
              ['Màu', 'Tốt, có thể chênh nhẹ giữa các lần in', 'Ổn định khi in số lượng lớn'],
            ],
          },
          {
            type: 'p',
            text: 'Với đơn ít, in kỹ thuật số trên decal + máy cắt bế là lựa chọn hợp lý nhất.',
          },
        ],
      },
      {
        h2: 'Mẹo giảm chi phí khi in ít',
        blocks: [
          {
            type: 'ul',
            items: [
              'Ghép nhiều mẫu sticker lên cùng một tờ decal (thường A4 hoặc A3) thay vì in từng mẫu riêng.',
              'Chọn hình bế đơn giản (tròn, vuông bo góc) — cắt nhanh hơn hình phức tạp.',
              'Kiss-cut để nguyên tờ rẻ và nhanh hơn die-cut từng con.',
              'Chuẩn bị file đúng ngay từ đầu — sửa file qua lại tốn thời gian và có xưởng tính phí.',
            ],
          },
        ],
      },
      {
        h2: 'Đặt in sticker số lượng ít qua Mivy',
        blocks: [
          {
            type: 'ol',
            items: [
              'Thiết kế trong Studio Sticker (tự tạo đường bế) hoặc chuẩn bị file sẵn.',
              'Gửi yêu cầu in: số lượng, khổ, chất liệu, ngày cần nhận.',
              'Mivy kiểm tra file, tìm xưởng phù hợp tại TP.HCM và báo giá qua Zalo.',
              'Đồng ý giá thì tiến hành in và hẹn giao.',
            ],
          },
        ],
      },
    ],
    faqs: [
      {
        q: 'In sticker ít nhất bao nhiêu thì được?',
        a: 'In kỹ thuật số không có số lượng tối thiểu cứng như offset. Bạn cứ gửi yêu cầu với số lượng mình cần, Mivy sẽ báo giá cụ thể.',
      },
      {
        q: 'Giá sticker in ít tính thế nào?',
        a: 'Thường tính theo tờ decal (A4/A3) cộng phí cắt bế, cán màng. Càng ghép nhiều con trên một tờ, giá mỗi con càng rẻ.',
      },
      {
        q: 'Bao lâu thì có sticker?',
        a: 'Tuỳ số lượng, chất liệu và lịch xưởng. Ghi rõ ngày cần nhận khi gửi yêu cầu để Mivy xác nhận.',
      },
    ],
    related: [
      { href: '/studio/sticker', label: 'Studio Sticker' },
      { href: '/huong-dan/chuan-bi-file-in-sticker-be', label: 'Chuẩn bị file in sticker bế' },
      { href: '/in/sticker-shop-online', label: 'Sticker cho shop online' },
      { href: '/in/in-so-luong-it-tphcm', label: 'In số lượng ít TP.HCM' },
    ],
    cta: { href: '/studio/sticker', label: 'Thiết kế sticker, gửi yêu cầu in' },
  },
];

export const GUIDE_SLUGS = GUIDES.map((g) => g.slug);

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
