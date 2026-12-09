// Landing niche data — 1 template, nhiều niche.
// Thêm 1 niche = thêm 1 object ở đây, không đụng UI. Đúng tinh thần "engine đẻ biến thể".
// Nội dung bám đúng nhu cầu soi được ở group Hội In Ấn (19/11/2026):
// nhỏ lẻ bị từ chối, gấp, file hay sai, giá mập mờ — xem output/phan-tich-nhu-cau/.

export type IconKey =
  | 'file'
  | 'small'
  | 'fast'
  | 'price'
  | 'palette'
  | 'ruler'
  | 'layers'
  | 'shield';

export type Pain = { icon: IconKey; title: string; desc: string };
export type Spec = { label: string; value: string };
export type Faq = { q: string; a: string };

export type Niche = {
  slug: string;
  /** Tên sản phẩm ngắn, dùng trong câu */
  product: string;
  /** Nhãn nhỏ phía trên H1 */
  eyebrow: string;
  h1: string;
  /** Câu mô tả dưới H1 */
  tagline: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  /** Link vào studio để tự thiết kế */
  studioHref: string;
  /** Nhãn nút CTA chính */
  ctaDesign: string;
  /** Nút phụ cạnh CTA chính (studio liên quan khác) */
  ctaAlt?: { href: string; label: string };
  pains: Pain[];
  specs: Spec[];
  steps: string[];
  faqs: Faq[];
};

const SHARED_PAINS: Pain[] = [
  {
    icon: 'file',
    title: 'Gửi kèm thiết kế',
    desc: 'Tải file thiết kế theo mẫu đã chọn để Mivy kiểm tra trước khi in.',
  },
  {
    icon: 'small',
    title: 'Nhận đơn lẻ, số lượng ít',
    desc: 'Không ép số lượng lớn. In vài chục chiếc vẫn làm — đúng nhu cầu shop nhỏ, mẫu mới, hàng test.',
  },
  {
    icon: 'price',
    title: 'Gửi nhu cầu theo mẫu',
    desc: 'Chọn số lượng, chất liệu và để lại thông tin liên hệ cho Mivy.',
  },
  {
    icon: 'fast',
    title: 'Ghi ngày cần nhận',
    desc: 'Cho Mivy biết ngày bạn cần hàng để xác nhận thời gian phù hợp.',
  },
];

export const NICHES: Niche[] = [
  {
    slug: 'tem-nuoc-hoa',
    product: 'tem nước hoa',
    eyebrow: 'Tem · nhãn · decal',
    h1: 'In tem nước hoa chiết — tự thiết kế, file chuẩn, nhận đơn lẻ',
    tagline:
      'Chọn mẫu đẹp, điền tên hương & dung tích, tải file thiết kế — rồi đặt in số lượng ít, giao nhanh. Không cần biết thiết kế.',
    metaTitle: 'In tem nước hoa chiết số lượng ít — tự thiết kế, file chuẩn | Mivy',
    metaDescription:
      'Tự thiết kế tem nước hoa chiết từ mẫu đẹp, tải file thiết kế. Nhận in số lượng ít, gửi yêu cầu trực tuyến. Miễn phí thiết kế.',
    keywords: [
      'in tem nước hoa',
      'in tem chiết nước hoa',
      'tem dán chai nước hoa',
      'in tem nước hoa số lượng ít',
      'decal nước hoa',
      'thiết kế tem nước hoa',
    ],
    studioHref: '/studio/sticker',
    ctaDesign: 'Tự thiết kế tem nước hoa',
    pains: SHARED_PAINS,
    specs: [
      { label: 'Khổ phổ biến', value: '3×4cm · 4×6cm · tem tròn Ø3–5cm' },
      { label: 'Chất liệu', value: 'Decal nhựa, decal trong, metalized (giả kim loại)' },
      { label: 'Gia công', value: 'Cán màng mờ/bóng, bế theo hình, cắt rời' },
      { label: 'Số lượng tối thiểu', value: 'Từ 50 tem' },
    ],
    steps: [
      'Chọn mẫu tem nước hoa trong kho — bố cục sang, hợp chai chiết.',
      'Điền tên hương, dung tích (5ml/10ml…), thêm logo nếu có.',
      'Xem trước và tải file thiết kế.',
      'Bấm "Gửi yêu cầu in" — Mivy sẽ liên hệ để xác nhận nhu cầu.',
    ],
    faqs: [
      {
        q: 'In ít (50–100 tem) có nhận không?',
        a: 'Có. Mivy chuyên nhận đơn lẻ, số lượng ít — đúng cho shop nước hoa chiết, mẫu mới hay hàng test. Không ép số lượng lớn.',
      },
      {
        q: 'Tôi không biết thiết kế, có làm được không?',
        a: 'Được. Bạn chỉ chọn mẫu có sẵn và điền nội dung (tên hương, dung tích). Mivy render bằng code nên chữ tiếng Việt luôn sắc nét, không méo.',
      },
      {
        q: 'File có bị xưởng chê thiếu chuẩn không?',
        a: 'Bạn có thể gửi file trực tiếp từ Studio. Mivy sẽ kiểm tra file và liên hệ nếu cần điều chỉnh.',
      },
      {
        q: 'Tem dán chai có bền, chống nước không?',
        a: 'Có. Dùng decal nhựa cán màng, bám tốt, chịu ẩm — hợp với chai nước hoa cầm tay thường xuyên.',
      },
    ],
  },
  {
    slug: 'tem-nhan-fnb',
    product: 'tem nhãn F&B',
    eyebrow: 'Tem · nhãn · decal',
    h1: 'In tem nhãn cho quán ăn, tiệm bánh, cà phê — trọn bộ, đơn lẻ',
    tagline:
      'Thêm logo cho tem dán ly, hộp mang đi hoặc thiết kế nhãn chai, hũ. Xem trước mẫu rồi gửi nhu cầu in.',
    metaTitle: 'In tem nhãn quán ăn, cà phê, tiệm bánh — đồng bộ, đơn lẻ | Mivy',
    metaDescription:
      'Thiết kế & in tem nhãn F&B: tem dán ly, nhãn hộp, sticker logo, tem niêm phong. Chọn mẫu, thêm logo và gửi yêu cầu in trực tuyến.',
    keywords: [
      'in tem nhãn quán ăn',
      'in sticker cà phê',
      'tem dán ly',
      'nhãn hộp đựng thức ăn',
      'in tem logo quán',
      'tem nhãn số lượng ít',
    ],
    studioHref: '/studio/sticker',
    ctaDesign: 'Thiết kế tem logo',
    ctaAlt: { href: '/studio/label', label: 'Thiết kế nhãn chai / hũ' },
    pains: SHARED_PAINS,
    specs: [
      { label: 'Loại hay in', value: 'Tem dán ly, nhãn hộp, sticker logo, tem niêm phong' },
      { label: 'Chất liệu', value: 'Decal giấy, decal nhựa, decal trong, tem vỡ' },
      { label: 'Gia công', value: 'Cán màng, bế tròn/vuông, cắt rời theo hình' },
      { label: 'Số lượng tối thiểu', value: 'Từ 100 tem' },
    ],
    steps: [
      'Chọn mẫu theo loại quán (đồ ăn, trà sữa, cà phê, bánh).',
      'Điền tên quán, slogan, thông tin liên hệ, gắn logo.',
      'Xem lại mẫu và kiểm tra kích thước.',
      'Gửi mẫu, số lượng và thông tin liên hệ cho Mivy.',
    ],
    faqs: [
      {
        q: 'Quán mới mở, in ít được không?',
        a: 'Được. Mivy nhận đơn lẻ từ 100 tem, hợp với quán mới hoặc khi muốn test mẫu trước khi in nhiều.',
      },
      {
        q: 'Có làm được trọn bộ cùng tông không?',
        a: 'Bạn có thể dùng cùng logo và màu thương hiệu cho từng mẫu tem, nhãn trong Studio.',
      },
      {
        q: 'Tem niêm phong bóc là rách có in được không?',
        a: 'Có. Mivy hỗ trợ tem vỡ (bóc ra là vỡ) dùng làm tem bảo hành, niêm phong hộp.',
      },
    ],
  },
  {
    slug: 'thiep-tat-nien',
    product: 'thiệp tất niên',
    eyebrow: 'Thiệp · sự kiện',
    h1: 'In thiệp mời tất niên — thiết kế nhanh, file chuẩn, kịp mùa',
    tagline:
      'Mẫu thiệp tất niên sang, điền tên công ty & thông tin buổi tiệc là xong. Xuất file in chuẩn, nhận in số lượng vừa, giao kịp lịch tổ chức.',
    metaTitle: 'In thiệp mời tất niên cuối năm — mẫu đẹp, file chuẩn | Mivy',
    metaDescription:
      'Thiết kế & in thiệp mời tất niên: mẫu sang, tự điền nội dung, xuất file in chuẩn (bleed, vạch cắt). Nhận in số lượng vừa, gửi yêu cầu trực tuyến.',
    keywords: [
      'in thiệp mời tất niên',
      'thiệp tất niên công ty',
      'mẫu thiệp tất niên',
      'in thiệp cuối năm',
      'thiệp mời year end party',
    ],
    studioHref: '/studio/cards',
    ctaDesign: 'Tự thiết kế thiệp tất niên',
    pains: SHARED_PAINS,
    specs: [
      { label: 'Khổ phổ biến', value: '12×22cm (bao thư) · ruột gấp 11×22cm' },
      { label: 'Chất liệu', value: 'Giấy mỹ thuật, couche 300gsm, ép kim tuỳ chọn' },
      { label: 'Gia công', value: 'Cấn gấp, ép kim, bo góc' },
      { label: 'Số lượng', value: 'Từ 50 thiệp' },
    ],
    steps: [
      'Chọn mẫu thiệp tất niên hợp ngành của công ty.',
      'Điền tên công ty, lời mời, thời gian & địa điểm tiệc.',
      'Xuất file in chuẩn — cả bao thư và ruột thiệp.',
      'Gửi mẫu và ngày cần nhận để Mivy liên hệ xác nhận.',
    ],
    faqs: [
      {
        q: 'Cuối năm in có kịp không?',
        a: 'Kịp. Thiết kế xong có file in ngay, Mivy ưu tiên đơn mùa tất niên và tìm xưởng gần để giao nhanh. Đặt sớm càng chắc.',
      },
      {
        q: 'Có cả bao thư và ruột thiệp không?',
        a: 'Có. Mẫu ra sẵn cả bao thư (12×22cm) và ruột gấp (11×22cm), cùng tông, xuất file in một lần.',
      },
    ],
  },
  {
    slug: 'lich-tet',
    product: 'lịch Tết',
    eyebrow: 'Lịch · quà Tết',
    h1: 'In lịch Tết 2027 — thiết kế theo thương hiệu, nhận số lượng ít',
    tagline:
      'Lịch bloc, lịch để bàn in logo công ty làm quà Tết. Chọn mẫu, gắn logo & ảnh sản phẩm, xuất file in chuẩn, nhận in số lượng vừa phải.',
    metaTitle: 'In lịch Tết 2027 theo thương hiệu — lịch bloc, để bàn | Mivy',
    metaDescription:
      'Thiết kế & in lịch Tết 2027: lịch bloc, lịch để bàn in logo công ty. Mẫu đẹp, tự gắn logo & ảnh, file in chuẩn, gửi yêu cầu trực tuyến.',
    keywords: [
      'in lịch tết 2027',
      'in lịch bloc',
      'lịch để bàn in logo',
      'lịch tết công ty',
      'in lịch quà tết',
    ],
    studioHref: '/studio/templates',
    ctaDesign: 'Tự thiết kế lịch Tết',
    pains: SHARED_PAINS,
    specs: [
      { label: 'Loại', value: 'Lịch bloc, lịch để bàn, lịch 1 tờ' },
      { label: 'Chất liệu', value: 'Giấy couche, bìa cứng, in offset/3D' },
      { label: 'Gia công', value: 'Đóng lò xo, dựng chân, ép kim logo' },
      { label: 'Số lượng', value: 'Từ 50 cuốn' },
    ],
    steps: [
      'Chọn mẫu lịch Tết hợp thương hiệu.',
      'Gắn logo, màu thương hiệu, ảnh sản phẩm.',
      'Xuất file in chuẩn cho xưởng.',
      'Gửi mẫu và ngày cần nhận để Mivy liên hệ xác nhận.',
    ],
    faqs: [
      {
        q: 'Làm quà Tết, in số lượng ít được không?',
        a: 'Được. Mivy nhận từ 50 cuốn, hợp với doanh nghiệp nhỏ muốn tặng khách thân thiết mà không phải in cả nghìn cuốn.',
      },
      {
        q: 'Có gắn logo và màu thương hiệu riêng không?',
        a: 'Có. Bạn gắn logo, chọn màu thương hiệu và ảnh sản phẩm — lịch ra đúng nhận diện công ty bạn.',
      },
    ],
  },
  {
    slug: 'thiep-cuoi',
    product: 'thiệp cưới',
    eyebrow: 'Thiệp cưới · sự kiện',
    h1: 'In thiệp cưới — tự điền tên cô dâu chú rể, file in đúng khổ, nhận in ít',
    tagline:
      'Chọn mẫu thiệp cưới, điền tên hai họ, giờ đón khách, địa chỉ tiệc — chữ tiếng Việt có dấu chuẩn, không lỗi font. Có file in cả thiệp và bao thư rồi mới quyết in.',
    metaTitle: 'In thiệp cưới đẹp, số lượng ít — tự thiết kế online | Mivy',
    metaDescription:
      'Thiết kế thiệp cưới online miễn phí: mẫu đẹp, chữ tiếng Việt chuẩn, file in có tràn lề và vạch cắt. Nhận in thiệp cưới số lượng ít tại TP.HCM.',
    keywords: [
      'in thiệp cưới',
      'thiệp cưới đẹp',
      'mẫu thiệp cưới',
      'in thiệp cưới số lượng ít',
      'thiết kế thiệp cưới online',
      'in thiệp cưới tphcm',
    ],
    studioHref: '/studio/cards',
    ctaDesign: 'Tự thiết kế thiệp cưới',
    ctaAlt: { href: '/studio/envelope', label: 'Thiết kế bao thư' },
    pains: [
      {
        icon: 'palette',
        title: 'Không lỗi font tiếng Việt',
        desc: 'Tên như "Nguyễn Quốc Bảo" hay "Trần Thu Hà" giữ đủ dấu, không vỡ chữ khi sang xưởng — lỗi hay gặp nhất khi tự làm thiệp bằng app điện thoại.',
      },
      {
        icon: 'ruler',
        title: 'Đúng khổ, có tràn lề',
        desc: 'File xuất kèm tràn lề và vạch cắt theo khổ thiệp đã chọn, nên mép thiệp không bị lộ viền trắng sau khi xén.',
      },
      {
        icon: 'small',
        title: 'Tiệc nhỏ vẫn nhận',
        desc: 'Đám cưới thân mật vài chục khách vẫn gửi yêu cầu in được, không phải in dư cả trăm thiệp.',
      },
      {
        icon: 'fast',
        title: 'Ghi rõ ngày cưới',
        desc: 'Điền ngày cần nhận thiệp khi gửi yêu cầu để Mivy xác nhận lịch in, chừa thời gian ghi tên khách.',
      },
    ],
    specs: [
      { label: 'Khổ phổ biến', value: '12×17cm · 10×15cm · gấp đôi 14×20cm · bao thư 12×18cm' },
      { label: 'Chất liệu', value: 'Giấy mỹ thuật, giấy kraft, couche 300gsm' },
      { label: 'Gia công', value: 'Ép kim, cán màng, bo góc, cấn gấp' },
      { label: 'Số lượng', value: 'Từ 50 thiệp' },
    ],
    steps: [
      'Chọn mẫu thiệp cưới theo phong cách: tối giản, cổ điển, hoa lá, song hỷ.',
      'Điền tên cô dâu chú rể, tên hai họ, giờ đón khách, địa chỉ nhà hàng.',
      'Xem trước mặt trước, mặt sau và bao thư.',
      'Gửi yêu cầu in kèm ngày cưới — Mivy liên hệ xác nhận.',
    ],
    faqs: [
      {
        q: 'Thiệp cưới nên in trước bao lâu?',
        a: 'Thường nên phát thiệp trước tiệc 2–3 tuần. Cộng thời gian in, ghi tên khách và đi phát, bạn nên chốt mẫu khoảng 4–5 tuần trước ngày cưới.',
      },
      {
        q: 'Có in được thiệp nhà trai và nhà gái khác nhau không?',
        a: 'Được. Dùng chung mẫu, đổi thứ tự tên và thông tin tiệc của từng nhà rồi gửi thành hai yêu cầu, số lượng riêng.',
      },
      {
        q: 'Thiệp có chừa chỗ ghi tên khách mời không?',
        a: 'Có. Mẫu chừa dòng "Kính mời…" để viết tay; nếu muốn in sẵn tên từng khách, ghi chú khi gửi yêu cầu để Mivy trao đổi thêm.',
      },
      {
        q: 'Âm lịch có ghi tự động không?',
        a: 'Bạn tự điền dòng ngày âm lịch trong mẫu. Nên kiểm tra lại với lịch vạn niên trước khi gửi in.',
      },
    ],
  },
  {
    slug: 'tem-nhan-my-pham',
    product: 'tem nhãn mỹ phẩm',
    eyebrow: 'Tem · nhãn · mỹ phẩm',
    h1: 'In tem nhãn mỹ phẩm handmade — tem chai serum, hũ kem, son, xà phòng',
    tagline:
      'Thiết kế tem cho chai serum, hũ kem, thỏi son, bánh xà phòng: tên sản phẩm, thành phần, dung tích, hạn dùng. Có file in chuẩn, đặt in số lượng ít cho lô hàng đầu.',
    metaTitle: 'In tem nhãn mỹ phẩm số lượng ít — tem chai, hũ kem | Mivy',
    metaDescription:
      'Thiết kế & in tem nhãn mỹ phẩm handmade: tem chai serum, hũ kem, son, xà phòng. Đủ chỗ cho thành phần, dung tích, hạn dùng. Nhận in số lượng ít.',
    keywords: [
      'in tem nhãn mỹ phẩm',
      'tem mỹ phẩm handmade',
      'in nhãn hũ kem',
      'tem dán chai serum',
      'in tem mỹ phẩm số lượng ít',
      'nhãn xà phòng handmade',
    ],
    studioHref: '/studio/sticker',
    ctaDesign: 'Thiết kế tem mỹ phẩm',
    ctaAlt: { href: '/studio/label', label: 'Nhãn quấn chai / hũ' },
    pains: [
      {
        icon: 'ruler',
        title: 'Vừa chai nhỏ',
        desc: 'Chai serum 10–30ml, hũ kem 15–50g có mặt dán rất hẹp. Chọn khổ tem theo chai trước, rồi mới sắp chữ — không bị tràn hay quá nhỏ.',
      },
      {
        icon: 'file',
        title: 'Đủ thông tin trên nhãn',
        desc: 'Có sẵn chỗ cho tên sản phẩm, dung tích, thành phần chính, ngày sản xuất, hạn dùng, cơ sở sản xuất.',
      },
      {
        icon: 'shield',
        title: 'Decal chịu dầu, chịu ẩm',
        desc: 'Mỹ phẩm hay dính dầu và nước — nên chọn decal nhựa cán màng thay vì decal giấy để tem không nhòe.',
      },
      {
        icon: 'small',
        title: 'Lô đầu in ít',
        desc: 'Ra mắt sản phẩm mới, test thị trường — gửi yêu cầu in vài trăm tem, không phải in cả cuộn nghìn tem.',
      },
    ],
    specs: [
      { label: 'Khổ phổ biến', value: 'Tem tròn Ø3–5cm · chữ nhật 3×5cm, 4×7cm · nhãn quấn chai' },
      { label: 'Chất liệu', value: 'Decal nhựa trắng, decal trong, decal metalized, decal giấy kraft' },
      { label: 'Gia công', value: 'Cán màng mờ/bóng, ép nhũ, bế theo hình, xén rời hoặc để tờ' },
      { label: 'Số lượng', value: 'Từ 100 tem' },
    ],
    steps: [
      'Chọn mẫu tem theo phong cách thương hiệu: tối giản, thiên nhiên, sang trọng.',
      'Điền tên sản phẩm, dung tích, thành phần, hạn dùng; gắn logo.',
      'Chỉnh khổ cho khớp chai/hũ thật và xem trước.',
      'Gửi yêu cầu in kèm chất liệu mong muốn — Mivy liên hệ xác nhận.',
    ],
    faqs: [
      {
        q: 'Nên dùng decal giấy hay decal nhựa cho mỹ phẩm?',
        a: 'Nên dùng decal nhựa (PP/PVC) có cán màng. Decal giấy rẻ hơn nhưng dễ thấm dầu, nhòe chữ khi khách cầm tay ướt.',
      },
      {
        q: 'Hũ kem tròn thì dán tem nắp hay tem thân?',
        a: 'Thường làm cả hai: tem tròn trên nắp để nhận diện, tem thân ghi thông tin. Có thể thiết kế hai mẫu cùng tông rồi gửi chung một yêu cầu.',
      },
      {
        q: 'Tem trong suốt có in được màu trắng không?',
        a: 'Tuỳ máy của xưởng. Nếu cần chữ trắng trên decal trong, ghi chú khi gửi yêu cầu để Mivy kiểm tra xưởng có in mực trắng.',
      },
      {
        q: 'Nhãn mỹ phẩm cần ghi những gì?',
        a: 'Tối thiểu nên có tên sản phẩm, dung tích/khối lượng, thành phần, hạn dùng và tên cơ sở sản xuất. Quy định cụ thể bạn nên đối chiếu văn bản hiện hành.',
      },
    ],
  },
  {
    slug: 'menu-quan',
    product: 'menu quán',
    eyebrow: 'Menu · quán cà phê · quán ăn',
    h1: 'In menu quán cà phê, quán ăn — đổi món, đổi giá vẫn tự sửa được',
    tagline:
      'Chọn mẫu menu, nhập tên món và giá, thêm ảnh món — tăng giá hay thêm món mới thì vào sửa lại, xuất file in mới, không phải nhờ thiết kế lại từ đầu.',
    metaTitle: 'In menu quán cà phê, quán ăn — mẫu đẹp, tự sửa giá | Mivy',
    metaDescription:
      'Thiết kế & in menu quán cà phê, trà sữa, quán ăn: menu sổ, menu 1 tờ, bảng menu treo tường. Tự nhập món & giá, xuất file in chuẩn, nhận in số lượng ít.',
    keywords: [
      'in menu',
      'in menu quán cà phê',
      'mẫu menu quán ăn',
      'thiết kế menu online',
      'in menu nhựa',
      'menu trà sữa',
    ],
    studioHref: '/studio/menubook',
    ctaDesign: 'Thiết kế menu sổ',
    ctaAlt: { href: '/studio/menuboard', label: 'Bảng menu treo tường' },
    pains: [
      {
        icon: 'layers',
        title: 'Sửa giá không cần thợ',
        desc: 'Menu là thứ đổi nhiều nhất của quán. Sửa trực tiếp tên món, giá, size rồi xuất file in mới trong vài phút.',
      },
      {
        icon: 'shield',
        title: 'Chịu được bàn quán',
        desc: 'Menu bị cầm, đổ nước, lau liên tục — chọn cán màng dày hoặc ép plastic để dùng lâu.',
      },
      {
        icon: 'small',
        title: 'Quán nhỏ in vài cuốn',
        desc: 'Quán 10 bàn chỉ cần vài cuốn menu và một bảng treo — vẫn gửi yêu cầu in được.',
      },
      {
        icon: 'palette',
        title: 'Đồng bộ với tem ly, bảng hiệu',
        desc: 'Dùng cùng logo, màu thương hiệu cho menu, tem dán ly và bảng menu sau quầy.',
      },
    ],
    specs: [
      { label: 'Loại', value: 'Menu 1 tờ A4/A3, menu gấp, menu sổ nhiều trang, bảng menu treo tường' },
      { label: 'Chất liệu', value: 'Couche 300gsm cán màng, nhựa PP, bìa cứng, bìa da' },
      { label: 'Gia công', value: 'Cán màng dày, ép plastic, bo góc, đóng gáy/lò xo' },
      { label: 'Số lượng', value: 'Từ 5 cuốn / 10 tờ' },
    ],
    steps: [
      'Chọn mẫu menu theo loại quán: cà phê, trà sữa, cơm, lẩu nướng.',
      'Nhập nhóm món, tên món, giá, size; thêm logo và ảnh món.',
      'Xem trước từng trang, kiểm tra giá lần cuối.',
      'Gửi yêu cầu in kèm chất liệu — Mivy liên hệ xác nhận.',
    ],
    faqs: [
      {
        q: 'Menu cà phê nên in khổ nào?',
        a: 'Quán nhỏ hay dùng A4 một tờ hai mặt hoặc A5 gấp đôi. Quán nhiều món nên dùng menu sổ A4 để chia nhóm món rõ ràng.',
      },
      {
        q: 'Giá thay đổi thường xuyên thì làm sao?',
        a: 'Lưu thiết kế trên Mivy, khi đổi giá chỉ cần sửa số rồi xuất file mới. Quán đổi giá liên tục có thể in menu 1 tờ cho rẻ, dễ thay.',
      },
      {
        q: 'Menu có bị bong, ướt khi dùng không?',
        a: 'Nên cán màng dày hoặc in trên nhựa PP — lau bằng khăn ướt được, không bong mép.',
      },
    ],
  },
  {
    slug: 'hop-banh',
    product: 'hộp bánh',
    eyebrow: 'Bao bì · hộp bánh',
    h1: 'In hộp bánh kem, hộp cupcake có logo tiệm — nhận số lượng ít',
    tagline:
      'Chọn kiểu hộp (hộp bánh kem có cửa sổ, hộp cupcake có khay, hộp bánh quy), gắn logo tiệm, xem trước 3D rồi gửi yêu cầu in.',
    metaTitle: 'In hộp bánh kem, hộp cupcake in logo — số lượng ít | Mivy',
    metaDescription:
      'Thiết kế & in hộp bánh kem, hộp cupcake, hộp bánh quy in logo tiệm bánh. Xem trước 3D, file bế đúng khuôn, nhận in số lượng ít tại TP.HCM.',
    keywords: [
      'in hộp bánh',
      'hộp bánh kem in logo',
      'in hộp cupcake',
      'hộp bánh quy',
      'in hộp giấy số lượng ít',
      'bao bì tiệm bánh',
    ],
    studioHref: '/studio/cakebox',
    ctaDesign: 'Thiết kế hộp bánh',
    ctaAlt: { href: '/studio/packaging', label: 'Hộp giấy / túi giấy khác' },
    pains: [
      {
        icon: 'layers',
        title: 'Xem trước 3D',
        desc: 'Thấy hộp gấp xong trông thế nào trước khi in — tránh logo nằm đúng nếp gấp hay bị lộn ngược ở nắp.',
      },
      {
        icon: 'ruler',
        title: 'Đúng khuôn bế',
        desc: 'Hộp in sai khuôn là bỏ cả lô. Thiết kế đặt theo khuôn hộp có sẵn, có tràn lề quanh đường bế.',
      },
      {
        icon: 'small',
        title: 'Tiệm nhỏ in vừa đủ',
        desc: 'Tiệm bánh tại nhà, tiệm mới mở — gửi yêu cầu in vài trăm hộp thay vì phải đặt hàng nghìn.',
      },
      {
        icon: 'shield',
        title: 'Giấy hợp thực phẩm',
        desc: 'Chọn giấy ivory, kraft có độ cứng vừa đủ đỡ bánh; hỏi thêm lớp tráng chống dầu nếu đựng bánh béo.',
      },
    ],
    specs: [
      { label: 'Kiểu hộp', value: 'Hộp bánh kem có cửa sổ, hộp cupcake 2–6 ô, hộp bánh quy, hộp quai xách' },
      { label: 'Chất liệu', value: 'Giấy ivory 300–350gsm, kraft, duplex' },
      { label: 'Gia công', value: 'Bế khuôn, cán màng, dán cửa sổ PET, ép nhũ logo' },
      { label: 'Số lượng', value: 'Từ 100 hộp' },
    ],
    steps: [
      'Chọn kiểu hộp và kích thước theo bánh (đế 16, 18, 20cm…).',
      'Gắn logo tiệm, chọn màu, thêm số điện thoại / fanpage.',
      'Xoay mô hình 3D kiểm tra các mặt.',
      'Gửi yêu cầu in kèm số lượng — Mivy liên hệ xác nhận.',
    ],
    faqs: [
      {
        q: 'Hộp bánh kem cỡ nào phổ biến?',
        a: 'Hay dùng theo đế bánh: hộp cho bánh đế 16, 18, 20cm, chiều cao 10–15cm tuỳ bánh tầng. Đo bánh thật rồi cộng thêm 1–2cm mỗi chiều.',
      },
      {
        q: 'Có in được hộp có cửa sổ nhìn thấy bánh không?',
        a: 'Có. Hộp bánh kem có cửa sổ dán màng PET trong là kiểu phổ biến nhất ở tiệm bánh.',
      },
      {
        q: 'In ít hộp có đắt hơn không?',
        a: 'Hộp in số lượng ít thường có giá mỗi hộp cao hơn vì chi phí khuôn bế chia cho ít hộp. Gửi yêu cầu để Mivy báo giá cụ thể theo số lượng.',
      },
    ],
  },
  {
    slug: 'card-visit',
    product: 'card visit',
    eyebrow: 'Danh thiếp · name card',
    h1: 'In card visit — tự thiết kế 2 mặt, chữ sắc nét, nhận in ít hộp',
    tagline:
      'Chọn mẫu danh thiếp, điền tên, chức danh, số điện thoại, gắn logo. File xuất đúng khổ 9×5.5cm có tràn lề — đưa xưởng là in.',
    metaTitle: 'In card visit đẹp — thiết kế danh thiếp online miễn phí | Mivy',
    metaDescription:
      'Thiết kế card visit 2 mặt online miễn phí: mẫu đẹp, gắn logo, đổi màu & font. File in đúng khổ 9×5.5cm có tràn lề. Nhận in danh thiếp số lượng ít tại TP.HCM.',
    keywords: [
      'in card visit',
      'thiết kế card visit',
      'in danh thiếp',
      'mẫu card visit đẹp',
      'in name card',
      'danh thiếp 2 mặt',
    ],
    studioHref: '/studio/cardvisit',
    ctaDesign: 'Tự thiết kế card visit',
    pains: [
      {
        icon: 'ruler',
        title: 'Đúng khổ 9×5.5cm',
        desc: 'File thiết kế bằng điện thoại thường sai tỉ lệ, in ra bị cắt mất chữ. Mẫu ở Mivy đặt sẵn khổ chuẩn và vùng an toàn.',
      },
      {
        icon: 'palette',
        title: 'Chữ nhỏ vẫn rõ',
        desc: 'Số điện thoại, email cỡ chữ nhỏ vẫn render sắc nét, không nhoè như ảnh chụp màn hình.',
      },
      {
        icon: 'layers',
        title: 'Đổi màu, font, bố cục',
        desc: 'Mẫu = bố cục × màu × font: đổi qua lại đến khi hợp thương hiệu, không phải bắt đầu lại.',
      },
      {
        icon: 'small',
        title: 'In vài hộp cũng được',
        desc: 'Mới đi làm, đổi chức danh — gửi yêu cầu in 1–2 hộp thay vì phải in số lượng lớn.',
      },
    ],
    specs: [
      { label: 'Khổ', value: '9×5.5cm (chuẩn VN) · 8.5×5.4cm · 9×5cm' },
      { label: 'Chất liệu', value: 'Couche 300gsm, giấy mỹ thuật, giấy Kraft, nhựa PVC' },
      { label: 'Gia công', value: 'Cán màng mờ/bóng, bo góc, ép kim, phủ UV định hình' },
      { label: 'Số lượng', value: 'Từ 1 hộp (100 card)' },
    ],
    steps: [
      'Chọn mẫu card visit theo ngành: văn phòng, bất động sản, spa, quán.',
      'Điền họ tên, chức danh, số điện thoại, email, địa chỉ; gắn logo.',
      'Đổi màu, font cho hợp logo; xem trước hai mặt.',
      'Gửi yêu cầu in kèm số hộp — Mivy liên hệ xác nhận.',
    ],
    faqs: [
      {
        q: 'Card visit khổ chuẩn là bao nhiêu?',
        a: 'Ở Việt Nam phổ biến nhất là 9×5.5cm. File in nên thêm tràn lề 2mm mỗi cạnh (thành 9.4×5.9cm) và giữ chữ cách mép ít nhất 3mm.',
      },
      {
        q: 'Một hộp card visit bao nhiêu cái?',
        a: 'Thường một hộp là 100 card. Mivy nhận in từ 1 hộp.',
      },
      {
        q: 'Cán màng mờ hay bóng đẹp hơn?',
        a: 'Cán mờ trông sang, ít bám vân tay, hợp đa số ngành. Cán bóng làm màu tươi hơn, hợp card nhiều ảnh, màu rực.',
      },
    ],
  },
  {
    slug: 'sticker-shop-online',
    product: 'sticker shop online',
    eyebrow: 'Sticker · shop online',
    h1: 'In sticker cho shop online — tem cảm ơn, tem dán hộp, sticker logo',
    tagline:
      'Tem "Cảm ơn bạn đã ủng hộ", tem dán niêm phong hộp hàng, sticker logo tặng kèm đơn. Chọn mẫu, gắn logo shop, file bế chuẩn — gửi yêu cầu in số lượng ít.',
    metaTitle: 'In sticker shop online — tem cảm ơn, tem dán hộp | Mivy',
    metaDescription:
      'Thiết kế & in sticker cho shop online: tem cảm ơn, tem niêm phong hộp, sticker logo, tem bế hình. File in có vạch bế chuẩn, nhận in số lượng ít tại TP.HCM.',
    keywords: [
      'in sticker shop online',
      'tem cảm ơn khách hàng',
      'sticker dán hộp',
      'in sticker logo',
      'in sticker số lượng ít',
      'tem niêm phong hộp hàng',
    ],
    studioHref: '/studio/sticker',
    ctaDesign: 'Thiết kế sticker shop',
    ctaAlt: { href: '/studio/tape', label: 'Băng keo in logo' },
    pains: [
      {
        icon: 'ruler',
        title: 'Vạch bế đúng hình',
        desc: 'Sticker bế theo hình logo cần đường bế riêng. File xuất sẵn đường cắt quanh hình, có lề để không cắt phạm vào chữ.',
      },
      {
        icon: 'palette',
        title: 'Đồng bộ thương hiệu',
        desc: 'Tem cảm ơn, tem niêm phong, sticker tặng kèm dùng chung logo và màu — khách mở hộp thấy chỉn chu.',
      },
      {
        icon: 'small',
        title: 'Shop mới in ít',
        desc: 'Mỗi tháng vài trăm đơn thì in vài trăm tem là vừa — không phải ôm cả nghìn tem tồn kho.',
      },
      {
        icon: 'layers',
        title: 'Nhiều mẫu một lần in',
        desc: 'Ghép nhiều mẫu sticker lên một tờ decal để in chung, tiết kiệm hơn in lẻ từng mẫu.',
      },
    ],
    specs: [
      { label: 'Loại hay in', value: 'Tem cảm ơn, tem niêm phong, sticker logo, tem bảo hành' },
      { label: 'Khổ phổ biến', value: 'Tròn Ø4–6cm · vuông 5×5cm · chữ nhật 6×3cm' },
      { label: 'Chất liệu', value: 'Decal giấy, decal nhựa, decal trong, decal vỡ (niêm phong)' },
      { label: 'Gia công', value: 'Cán màng, bế theo hình (kiss-cut / die-cut), xén rời' },
    ],
    steps: [
      'Chọn mẫu: tem cảm ơn, tem niêm phong hoặc sticker logo.',
      'Gắn logo, tên shop, fanpage / mã QR; chỉnh khổ.',
      'Xem trước đường bế quanh hình.',
      'Gửi yêu cầu in kèm số lượng — Mivy liên hệ xác nhận.',
    ],
    faqs: [
      {
        q: 'Kiss-cut và die-cut khác nhau thế nào?',
        a: 'Kiss-cut chỉ cắt lớp decal, giữ nguyên lớp đế — sticker nằm trên tờ, dễ bóc. Die-cut cắt đứt cả đế thành từng con riêng, hợp để tặng kèm đơn.',
      },
      {
        q: 'Tem niêm phong nên dùng loại nào?',
        a: 'Decal vỡ (bóc ra là rách vụn) để chống bóc lại. Nếu chỉ cần dán kín hộp cho đẹp, decal giấy cán màng là đủ.',
      },
      {
        q: 'In sticker ít nhất bao nhiêu?',
        a: 'Mivy nhận đơn nhỏ — gửi yêu cầu kèm số lượng bạn cần, Mivy sẽ tìm xưởng phù hợp và báo giá.',
      },
    ],
  },
  {
    slug: 'thiep-tet-doanh-nghiep',
    product: 'thiệp Tết doanh nghiệp',
    eyebrow: 'Thiệp · quà Tết',
    h1: 'In thiệp chúc Tết doanh nghiệp 2027 — gắn logo, lời chúc riêng',
    tagline:
      'Thiệp chúc Tết gửi khách hàng, đối tác: chọn mẫu Tết, gắn logo công ty, viết lời chúc và chữ ký. Có file in đúng khổ, kịp gửi trước Tết.',
    metaTitle: 'In thiệp chúc Tết doanh nghiệp 2027 — gắn logo | Mivy',
    metaDescription:
      'Thiết kế & in thiệp chúc Tết doanh nghiệp 2027: mẫu Tết sang, gắn logo, lời chúc riêng. File in chuẩn, nhận in số lượng vừa phải, gửi yêu cầu trực tuyến.',
    keywords: [
      'in thiệp tết',
      'thiệp chúc tết doanh nghiệp',
      'thiệp tết 2027',
      'mẫu thiệp chúc mừng năm mới',
      'thiệp tết in logo công ty',
    ],
    studioHref: '/studio/greeting',
    ctaDesign: 'Thiết kế thiệp Tết',
    ctaAlt: { href: '/in/lich-tet', label: 'Xem in lịch Tết' },
    pains: [
      {
        icon: 'palette',
        title: 'Mẫu Tết không sến',
        desc: 'Mẫu theo nhiều phong cách: truyền thống đỏ vàng, tối giản hiện đại, minh hoạ — hợp hình ảnh công ty.',
      },
      {
        icon: 'file',
        title: 'Lời chúc riêng',
        desc: 'Tự viết lời chúc, tên người gửi, chức danh — không phải dùng câu chúc in sẵn giống mọi công ty.',
      },
      {
        icon: 'small',
        title: 'Gửi khách thân thiết',
        desc: 'Công ty nhỏ chỉ cần vài chục thiệp cho khách quen — vẫn gửi yêu cầu in được.',
      },
      {
        icon: 'fast',
        title: 'Đặt sớm, tránh dồn',
        desc: 'Xưởng in kín việc từ giữa tháng Chạp. Ghi ngày cần nhận để Mivy xác nhận lịch sớm.',
      },
    ],
    specs: [
      { label: 'Khổ phổ biến', value: 'Gấp đôi 10×15cm, 12×17cm · bao thư 12×18cm' },
      { label: 'Chất liệu', value: 'Giấy mỹ thuật, couche 300gsm, giấy ánh kim' },
      { label: 'Gia công', value: 'Ép kim vàng/đỏ, cấn gấp, dập nổi logo' },
      { label: 'Số lượng', value: 'Từ 50 thiệp' },
    ],
    steps: [
      'Chọn mẫu thiệp Tết hợp hình ảnh công ty.',
      'Gắn logo, viết lời chúc, tên và chức danh người gửi.',
      'Xem trước mặt ngoài, mặt trong.',
      'Gửi yêu cầu in kèm ngày cần nhận — Mivy liên hệ xác nhận.',
    ],
    faqs: [
      {
        q: 'Nên đặt in thiệp Tết từ lúc nào?',
        a: 'Nên chốt mẫu trước Tết khoảng 4 tuần. Càng gần Tết xưởng càng kín lịch, ép kim và gia công dễ bị trễ.',
      },
      {
        q: 'Có làm cả thiệp và bao thư cùng tông không?',
        a: 'Có. Thiết kế thiệp ở studio Thiệp chúc mừng và bao thư ở studio Bao thư, cùng logo và màu.',
      },
      {
        q: 'Có in được tên từng khách hàng lên thiệp không?',
        a: 'Ghi chú danh sách khi gửi yêu cầu để Mivy trao đổi; số lượng ít có thể để trống dòng tên để ký tay cho trang trọng.',
      },
    ],
  },
  {
    slug: 'nhan-chai-hu',
    product: 'nhãn chai hũ',
    eyebrow: 'Nhãn · thực phẩm đóng chai',
    h1: 'In nhãn chai, hũ thực phẩm — mật ong, nước mắm, gia vị, đồ khô',
    tagline:
      'Nhãn quấn chai, nhãn hũ thuỷ tinh cho cơ sở nhỏ: tên sản phẩm, khối lượng, thành phần, hạn dùng, mã vạch. Chọn mẫu, điền thông tin, gửi yêu cầu in số lượng ít.',
    metaTitle: 'In nhãn chai, hũ thực phẩm số lượng ít — mật ong, nước mắm | Mivy',
    metaDescription:
      'Thiết kế & in nhãn chai, hũ thực phẩm: mật ong, nước mắm, gia vị, đồ khô. Đủ chỗ thông tin bắt buộc, khổ theo chai thật. Nhận in số lượng ít.',
    keywords: [
      'in nhãn chai',
      'in nhãn hũ',
      'nhãn mật ong',
      'nhãn nước mắm',
      'tem nhãn thực phẩm',
      'in nhãn số lượng ít',
    ],
    studioHref: '/studio/label',
    ctaDesign: 'Thiết kế nhãn chai / hũ',
    ctaAlt: { href: '/studio/sticker', label: 'Tem tròn dán nắp' },
    pains: [
      {
        icon: 'ruler',
        title: 'Khổ theo chai thật',
        desc: 'Nhãn quấn chai phải tính theo chu vi và chiều cao vùng dán. Chọn chai/hũ theo kích thước thật, xem nhãn quấn trên mô hình 3D.',
      },
      {
        icon: 'file',
        title: 'Đủ thông tin bắt buộc',
        desc: 'Có sẵn ô cho khối lượng tịnh, thành phần, NSX/HSD, hướng dẫn bảo quản, cơ sở sản xuất.',
      },
      {
        icon: 'shield',
        title: 'Chịu nước, chịu lạnh',
        desc: 'Chai nước mắm, hũ để tủ lạnh dễ đọng nước — chọn decal nhựa cán màng để nhãn không bong.',
      },
      {
        icon: 'small',
        title: 'Cơ sở nhỏ in ít',
        desc: 'Làm hàng theo mùa, theo mẻ — gửi yêu cầu in vài trăm nhãn mỗi đợt.',
      },
    ],
    specs: [
      { label: 'Loại', value: 'Nhãn quấn chai, nhãn mặt trước + sau, tem tròn nắp, tem niêm phong' },
      { label: 'Chất liệu', value: 'Decal giấy, decal nhựa, decal kraft, decal trong' },
      { label: 'Gia công', value: 'Cán màng, bế theo khổ, xén rời hoặc để cuộn' },
      { label: 'Số lượng', value: 'Từ 100 nhãn' },
    ],
    steps: [
      'Chọn loại chai/hũ theo kích thước thật và kiểu nhãn.',
      'Điền tên sản phẩm, khối lượng, thành phần, hạn dùng; gắn logo.',
      'Xem thành phẩm 3D trên chai/hũ.',
      'Gửi yêu cầu in kèm số lượng — Mivy liên hệ xác nhận.',
    ],
    faqs: [
      {
        q: 'Đo chai thế nào để làm nhãn quấn?',
        a: 'Đo chu vi thân chai bằng thước dây ở vùng dán, trừ 0.5–1cm để hai mép không chồng; đo chiều cao vùng thẳng (bỏ phần cong vai chai).',
      },
      {
        q: 'Hũ thuỷ tinh để tủ lạnh có bong nhãn không?',
        a: 'Decal giấy dễ bong khi đọng nước. Nên dùng decal nhựa cán màng, dán lúc hũ khô ráo.',
      },
      {
        q: 'Nhãn thực phẩm cần ghi gì?',
        a: 'Thường gồm tên sản phẩm, khối lượng tịnh, thành phần, ngày sản xuất, hạn dùng, hướng dẫn bảo quản và thông tin cơ sở. Bạn nên đối chiếu quy định ghi nhãn hiện hành.',
      },
    ],
  },
  {
    slug: 'in-so-luong-it-tphcm',
    product: 'in số lượng ít',
    eyebrow: 'In ấn · TP.HCM',
    h1: 'In số lượng ít tại TP.HCM — tem, thiệp, card, hộp, menu từ đơn nhỏ',
    tagline:
      'Xưởng hay từ chối đơn vài chục, vài trăm cái. Mivy nhận đơn nhỏ, kiểm tra file giúp bạn rồi tìm xưởng phù hợp tại TP.HCM để in.',
    metaTitle: 'In số lượng ít TP.HCM — nhận đơn lẻ tem, thiệp, card | Mivy',
    metaDescription:
      'Dịch vụ in số lượng ít tại TP.HCM: tem nhãn, sticker, thiệp, card visit, hộp giấy, menu. Tự thiết kế miễn phí hoặc gửi file sẵn, Mivy kiểm tra file và báo giá qua Zalo.',
    keywords: [
      'in số lượng ít',
      'in số lượng ít tphcm',
      'in ấn đơn lẻ',
      'xưởng in nhận đơn nhỏ',
      'in nhanh tphcm',
      'in ít giá rẻ',
    ],
    studioHref: '/studio/print-custom',
    ctaDesign: 'Gửi yêu cầu in',
    ctaAlt: { href: '/studio/templates', label: 'Chọn mẫu thiết kế' },
    pains: [
      {
        icon: 'small',
        title: 'Không bị từ chối vì ít',
        desc: 'Đơn 50 tem, 1 hộp card, 20 thiệp — Mivy vẫn nhận và tìm xưởng chịu làm.',
      },
      {
        icon: 'file',
        title: 'Kiểm tra file trước khi in',
        desc: 'Thiếu tràn lề, ảnh mờ, sai hệ màu là lý do hay gặp khiến hàng in ra khác màn hình. Mivy soát file trước khi chuyển xưởng.',
      },
      {
        icon: 'price',
        title: 'Báo giá rõ trước khi in',
        desc: 'Gửi yêu cầu, Mivy báo giá qua Zalo. Bạn đồng ý mới tiến hành.',
      },
      {
        icon: 'fast',
        title: 'Ghi ngày cần nhận',
        desc: 'Cho biết ngày bạn cần hàng để Mivy chọn xưởng có lịch phù hợp.',
      },
    ],
    specs: [
      { label: 'Nhận in', value: 'Tem nhãn, sticker, thiệp, card visit, hộp giấy, menu, tờ rơi, poster' },
      { label: 'Khu vực', value: 'TP.HCM — tỉnh khác trao đổi qua Zalo' },
      { label: 'File', value: 'Thiết kế trên Mivy hoặc gửi file sẵn (PDF, AI, PNG độ phân giải cao)' },
      { label: 'Báo giá', value: 'Qua Zalo, theo số lượng và chất liệu' },
    ],
    steps: [
      'Tự thiết kế trên Mivy hoặc chuẩn bị file có sẵn.',
      'Gửi yêu cầu in: loại sản phẩm, số lượng, chất liệu, ngày cần.',
      'Mivy kiểm tra file và báo giá qua Zalo.',
      'Đồng ý giá — Mivy chuyển xưởng in và hẹn giao.',
    ],
    faqs: [
      {
        q: 'Vì sao xưởng thường không nhận đơn ít?',
        a: 'Mỗi lần in tốn công lên máy, canh màu, làm khuôn. Đơn ít thì chi phí này chia cho ít sản phẩm nên xưởng ngại. Mivy chọn xưởng hợp với đơn nhỏ.',
      },
      {
        q: 'In ít thì giá mỗi cái có cao hơn không?',
        a: 'Thường có — giá mỗi sản phẩm giảm dần khi số lượng tăng. Bù lại bạn không phải in dư, không tồn kho.',
      },
      {
        q: 'File của tôi làm ở Canva có in được không?',
        a: 'Được, nhưng nên xuất PDF Print có vạch cắt và tràn lề. Mivy sẽ kiểm tra và báo nếu file cần sửa trước khi in.',
      },
      {
        q: 'Ở tỉnh có đặt được không?',
        a: 'Hàng in tại TP.HCM. Bạn ở tỉnh cứ gửi yêu cầu, Mivy trao đổi cách gửi hàng và phí qua Zalo.',
      },
    ],
  },
];

export const NICHE_SLUGS = NICHES.map((n) => n.slug);

export function getNiche(slug: string): Niche | undefined {
  return NICHES.find((n) => n.slug === slug);
}
