import path from 'node:path';
import { fileURLToPath } from 'node:url';
import PptxGenJS from 'pptxgenjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ASSETS = path.join(__dirname, 'assets');
const LOGO = path.join(__dirname, 'hust-logo.png');
const OUT_FILE = path.resolve(__dirname, '..', 'BaoCao_ET4711_Nhom_Evolve_HUST.pptx');

const C = {
  red: 'C02135',
  redDark: '8C1625',
  redSoft: 'FDF2F4',
  redBorder: 'F2C2C9',
  gold: 'F4C430',
  copper: 'D99559',
  navy: '101522',
  navySoft: '1A2236',
  ink: '1E2430',
  muted: '545E70',
  lightBg: 'F6F7FA',
  white: 'FFFFFF',
  border: 'E1E5EE',
  green: '16A34A',
  greenBg: 'ECFDF3',
  blue: '1D4ED8',
  blueBg: 'EFF6FF',
};

const FONT = 'Segoe UI';
const TOTAL_SLIDES = 13;

const pptx = new PptxGenJS();
pptx.layout = 'LAYOUT_WIDE'; // 13.333 x 7.5 in
pptx.author = 'Phạm Chí Dũng · Nguyễn Hoàng Nam · Nguyễn Đình Thanh';
pptx.company = 'Đại học Bách khoa Hà Nội (HUST) — Trường Điện - Điện tử';
pptx.subject = 'ET4711 — Lập trình Web và Ứng dụng Di động (Lớp 173915 · Kỳ 20261)';
pptx.title = 'Evolve — Hệ thống Quản lý Dự án & Tài liệu Đa nền tảng (Web & Mobile APK)';

function addHustChrome(slide, slideNum, sectionLabel, title, subtitle = '') {
  slide.background = { color: C.white };

  // Top crimson bar
  slide.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 0,
    w: 13.333,
    h: 0.08,
    fill: { color: C.red },
    line: { color: C.red, width: 0 },
  });

  // HUST Crest top-left (exact 2:3 ratio)
  slide.addImage({
    path: LOGO,
    x: 0.5,
    y: 0.22,
    w: 0.42,
    h: 0.63,
  });

  // Eyebrow + Slide Title
  slide.addText(sectionLabel.toUpperCase(), {
    x: 1.05,
    y: 0.2,
    w: 9.5,
    h: 0.24,
    fontFace: FONT,
    fontSize: 9.5,
    bold: true,
    color: C.red,
    charSpacing: 0.8,
  });

  slide.addText(title, {
    x: 1.05,
    y: 0.42,
    w: 10.6,
    h: 0.44,
    fontFace: FONT,
    fontSize: 22,
    bold: true,
    color: C.ink,
    margin: 0,
  });

  if (subtitle) {
    slide.addText(subtitle, {
      x: 1.05,
      y: 0.86,
      w: 11.6,
      h: 0.24,
      fontFace: FONT,
      fontSize: 10.5,
      color: C.muted,
      margin: 0,
    });
  }

  // Right header HUST school label
  slide.addText('HUST · SEEE', {
    x: 11.4,
    y: 0.22,
    w: 1.4,
    h: 0.28,
    fontFace: FONT,
    fontSize: 10,
    bold: true,
    color: C.redDark,
    align: 'right',
  });

  // Header divider line
  const divY = subtitle ? 1.15 : 0.98;
  slide.addShape(pptx.ShapeType.line, {
    x: 0.5,
    y: divY,
    w: 12.333,
    h: 0,
    line: { color: C.border, width: 1 },
  });
  slide.addShape(pptx.ShapeType.rect, {
    x: 0.5,
    y: divY - 0.015,
    w: 1.5,
    h: 0.04,
    fill: { color: C.red },
    line: { type: 'none' },
  });

  // Footer
  slide.addShape(pptx.ShapeType.line, {
    x: 0.5,
    y: 7.04,
    w: 12.333,
    h: 0,
    line: { color: C.redBorder, width: 0.75 },
  });

  slide.addText('ET4711 — Lập trình Web và Ứng dụng Di động  |  Lớp 173915 · Kỳ 20261  |  Nhóm Evolve', {
    x: 0.5,
    y: 7.1,
    w: 10.5,
    h: 0.28,
    fontFace: FONT,
    fontSize: 9,
    color: C.muted,
  });

  slide.addShape(pptx.ShapeType.roundRect, {
    x: 11.95,
    y: 7.1,
    w: 0.88,
    h: 0.26,
    rectRadius: 0.12,
    fill: { color: C.red },
    line: { type: 'none' },
  });
  slide.addText(`${String(slideNum).padStart(2, '0')} / ${TOTAL_SLIDES}`, {
    x: 11.95,
    y: 7.1,
    w: 0.88,
    h: 0.26,
    fontFace: FONT,
    fontSize: 9,
    bold: true,
    color: C.white,
    align: 'center',
    valign: 'middle',
  });
}

function addBrowserFrame(slide, imgPath, x, y, w, caption = '') {
  // Exact 1.6 ratio for desktop screenshots (1024x640)
  const imgH = w / 1.6;
  const barH = 0.24;
  const pad = 0.06;
  const totalH = barH + imgH + pad;

  slide.addShape(pptx.ShapeType.roundRect, {
    x: x - pad,
    y: y - pad,
    w: w + pad * 2,
    h: totalH + pad,
    rectRadius: 0.1,
    fill: { color: C.navy },
    line: { color: '2B354D', width: 1 },
    shadow: { type: 'outer', blur: 8, offset: 3, angle: 45, color: '000000', opacity: 0.2 },
  });

  // 3 window dots
  const dotColors = ['EF4444', 'F59E0B', '22C55E'];
  dotColors.forEach((col, i) => {
    slide.addShape(pptx.ShapeType.ellipse, {
      x: x + 0.08 + i * 0.14,
      y: y + 0.04,
      w: 0.08,
      h: 0.08,
      fill: { color: col },
      line: { type: 'none' },
    });
  });

  if (caption) {
    slide.addText(caption, {
      x: x + 0.58,
      y: y,
      w: w - 0.65,
      h: 0.18,
      fontFace: FONT,
      fontSize: 8.5,
      color: '94A3B8',
      align: 'right',
    });
  }

  slide.addImage({
    path: imgPath,
    x,
    y: y + barH - 0.02,
    w,
    h: imgH,
  });

  return totalH + pad;
}

function addPhoneFrame(slide, imgPath, x, y, imgH, label = '') {
  // Exact 0.462 ratio for mobile screenshots (473x1024)
  const imgW = imgH * 0.462;
  const pad = 0.1;
  const topBezel = 0.16;
  const botBezel = 0.16;

  slide.addShape(pptx.ShapeType.roundRect, {
    x: x - pad,
    y: y - topBezel,
    w: imgW + pad * 2,
    h: imgH + topBezel + botBezel,
    rectRadius: 0.22,
    fill: { color: C.navy },
    line: { color: '334155', width: 1.5 },
    shadow: { type: 'outer', blur: 10, offset: 4, angle: 45, color: '000000', opacity: 0.25 },
  });

  // Speaker notch
  slide.addShape(pptx.ShapeType.roundRect, {
    x: x + imgW / 2 - 0.25,
    y: y - 0.1,
    w: 0.5,
    h: 0.05,
    rectRadius: 0.03,
    fill: { color: '334155' },
    line: { type: 'none' },
  });

  slide.addImage({
    path: imgPath,
    x,
    y,
    w: imgW,
    h: imgH,
  });

  if (label) {
    slide.addText(label, {
      x: x - pad - 0.15,
      y: y + imgH + botBezel + 0.08,
      w: imgW + pad * 2 + 0.3,
      h: 0.26,
      fontFace: FONT,
      fontSize: 9.2,
      bold: true,
      color: C.ink,
      align: 'center',
    });
  }
}

function addCard(slide, x, y, w, h, opts = {}) {
  slide.addShape(pptx.ShapeType.roundRect, {
    x,
    y,
    w,
    h,
    rectRadius: 0.1,
    fill: { color: opts.fill || C.lightBg },
    line: { color: opts.border || C.border, width: opts.borderWidth ?? 1 },
  });
  if (opts.accentLeft) {
    slide.addShape(pptx.ShapeType.rect, {
      x,
      y: y + 0.08,
      w: 0.06,
      h: h - 0.16,
      fill: { color: opts.accentLeft },
      line: { type: 'none' },
    });
  }
  if (opts.accentTop) {
    slide.addShape(pptx.ShapeType.rect, {
      x: x + 0.06,
      y,
      w: w - 0.12,
      h: 0.06,
      fill: { color: opts.accentTop },
      line: { type: 'none' },
    });
  }
}

// =========================================================================
// SLIDE 1 — HUST OFFICIAL COVER SLIDE
// =========================================================================
{
  const s = pptx.addSlide();
  s.background = { color: C.white };

  // Left Bold HUST Crimson Panel
  s.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 0,
    w: 3.9,
    h: 7.5,
    fill: { color: C.red },
    line: { type: 'none' },
  });

  // Subtle decorative deep maroon bottom-left band & gold vertical stripe
  s.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 6.35,
    w: 3.9,
    h: 1.15,
    fill: { color: C.redDark },
    line: { type: 'none' },
  });
  s.addShape(pptx.ShapeType.rect, {
    x: 3.9,
    y: 0,
    w: 0.08,
    h: 7.5,
    fill: { color: C.gold },
    line: { type: 'none' },
  });

  // White Crest Card
  s.addShape(pptx.ShapeType.roundRect, {
    x: 1.18,
    y: 0.72,
    w: 1.54,
    h: 2.22,
    rectRadius: 0.14,
    fill: { color: C.white },
    line: { color: C.gold, width: 1.5 },
    shadow: { type: 'outer', blur: 8, offset: 3, angle: 45, color: '000000', opacity: 0.22 },
  });
  s.addImage({
    path: LOGO,
    x: 1.32,
    y: 0.85,
    w: 1.26,
    h: 1.89,
  });

  s.addText('ĐẠI HỌC BÁCH KHOA HÀ NỘI', {
    x: 0.25,
    y: 3.2,
    w: 3.4,
    h: 0.45,
    fontFace: FONT,
    fontSize: 13.5,
    bold: true,
    color: C.white,
    align: 'center',
  });
  s.addText('HANOI UNIVERSITY OF SCIENCE\nAND TECHNOLOGY', {
    x: 0.25,
    y: 3.65,
    w: 3.4,
    h: 0.48,
    fontFace: FONT,
    fontSize: 8.5,
    color: 'FDE2E6',
    align: 'center',
    charSpacing: 0.5,
  });

  s.addShape(pptx.ShapeType.line, {
    x: 0.85,
    y: 4.3,
    w: 2.2,
    h: 0,
    line: { color: C.gold, width: 1.2 },
  });

  s.addText('TRƯỜNG ĐIỆN – ĐIỆN TỬ\nKhoa Kỹ thuật Truyền thông', {
    x: 0.25,
    y: 4.48,
    w: 3.4,
    h: 0.75,
    fontFace: FONT,
    fontSize: 11.5,
    bold: true,
    color: C.white,
    align: 'center',
    lineSpacingMultiple: 1.3,
  });

  s.addText('HỌC KỲ 20261  ·  MÃ LỚP 173915\nPhòng C7-126  ·  Tháng 12 / 2026', {
    x: 0.25,
    y: 6.55,
    w: 3.4,
    h: 0.72,
    fontFace: FONT,
    fontSize: 10,
    color: 'FDE2E6',
    align: 'center',
    lineSpacingMultiple: 1.35,
  });

  // Right Hero Content
  s.addShape(pptx.ShapeType.roundRect, {
    x: 4.5,
    y: 0.65,
    w: 4.9,
    h: 0.36,
    rectRadius: 0.18,
    fill: { color: C.redSoft },
    line: { color: C.redBorder, width: 1 },
  });
  s.addText('BÁO CÁO ĐỒ ÁN MÔN HỌC  ·  MÃ HP: ET4711', {
    x: 4.5,
    y: 0.65,
    w: 4.9,
    h: 0.36,
    fontFace: FONT,
    fontSize: 10,
    bold: true,
    color: C.red,
    align: 'center',
    valign: 'middle',
  });

  s.addText('Lập trình Web và Ứng dụng Di động', {
    x: 4.5,
    y: 1.15,
    w: 8.3,
    h: 0.35,
    fontFace: FONT,
    fontSize: 14,
    bold: true,
    color: C.muted,
  });

  s.addText('EVOLVE WORKSPACE', {
    x: 4.5,
    y: 1.55,
    w: 8.3,
    h: 0.72,
    fontFace: FONT,
    fontSize: 38,
    bold: true,
    color: C.red,
  });

  s.addText('Nền tảng Quản lý Dự án, Đa góc nhìn & Tài liệu Nhóm\nĐồng bộ Trực tuyến trên Web và Mobile Android APK', {
    x: 4.5,
    y: 2.32,
    w: 8.3,
    h: 0.78,
    fontFace: FONT,
    fontSize: 16,
    bold: true,
    color: C.ink,
    lineSpacingMultiple: 1.25,
  });

  // Instructor Info Box
  addCard(s, 4.5, 3.28, 8.25, 0.85, { fill: C.lightBg, border: C.border, accentLeft: C.red });
  s.addText('GIẢNG VIÊN HƯỚNG DẪN', {
    x: 4.74,
    y: 3.38,
    w: 4,
    h: 0.22,
    fontFace: FONT,
    fontSize: 9,
    bold: true,
    color: C.red,
  });
  s.addText('PGS. TS. Đỗ Trọng Tuấn   ·   TS. Bùi Tiến Cường', {
    x: 4.74,
    y: 3.63,
    w: 7.8,
    h: 0.36,
    fontFace: FONT,
    fontSize: 14,
    bold: true,
    color: C.ink,
  });

  // Student Team Table
  s.addText('NHÓM SINH VIÊN THỰC HIỆN (3 THÀNH VIÊN)', {
    x: 4.5,
    y: 4.35,
    w: 8.25,
    h: 0.26,
    fontFace: FONT,
    fontSize: 10,
    bold: true,
    color: C.muted,
  });

  s.addTable(
    [
      [
        { text: 'STT', options: { bold: true, color: C.white, fill: { color: C.red }, align: 'center' } },
        { text: 'Họ và tên sinh viên', options: { bold: true, color: C.white, fill: { color: C.red } } },
        { text: 'MSSV', options: { bold: true, color: C.white, fill: { color: C.red }, align: 'center' } },
        { text: 'Vai trò chính', options: { bold: true, color: C.white, fill: { color: C.red } } },
      ],
      [
        { text: '01', options: { align: 'center', bold: true, color: C.red } },
        { text: 'Phạm Chí Dũng', options: { bold: true, color: C.ink } },
        { text: '20250922E', options: { align: 'center', fontFace: 'Consolas', color: C.ink } },
        { text: 'Nhóm trưởng · Backend API & Bảo mật RBAC', options: { color: C.muted } },
      ],
      [
        { text: '02', options: { align: 'center', bold: true, color: C.red } },
        { text: 'Nguyễn Hoàng Nam', options: { bold: true, color: C.ink } },
        { text: '20250169E', options: { align: 'center', fontFace: 'Consolas', color: C.ink } },
        { text: 'Frontend UI/UX · Tài liệu Docs & Cộng tác', options: { color: C.muted } },
      ],
      [
        { text: '03', options: { align: 'center', bold: true, color: C.red } },
        { text: 'Nguyễn Đình Thanh', options: { bold: true, color: C.ink } },
        { text: '20250337E', options: { align: 'center', fontFace: 'Consolas', color: C.ink } },
        { text: 'Frontend Đa góc nhìn · Mobile APK & Online', options: { color: C.muted } },
      ],
    ],
    {
      x: 4.5,
      y: 4.66,
      w: 8.25,
      colW: [0.65, 2.35, 1.45, 3.8],
      rowH: [0.4, 0.46, 0.46, 0.46],
      fontFace: FONT,
      fontSize: 11,
      border: { type: 'solid', pt: 0.75, color: C.border },
      valign: 'middle',
      fill: { color: C.white },
      autoPage: false,
    },
  );

  // Live link pill at bottom right
  s.addText('🌐 Web Online: https://desktop-99g4oqt.tail958814.ts.net   |   📱 Android: evolve-app.apk', {
    x: 4.5,
    y: 6.72,
    w: 8.3,
    h: 0.35,
    fontFace: FONT,
    fontSize: 10,
    bold: true,
    color: C.navySoft,
  });
}

// =========================================================================
// SLIDE 2 — AGENDA / NỘI DUNG TRÌNH BÀY
// =========================================================================
{
  const s = pptx.addSlide();
  addHustChrome(
    s,
    2,
    'Tổng quan bài báo cáo',
    'Nội dung trình bày',
    'Lộ trình trình bày đồ án Evolve Web & Mobile APK (6 phần chính)',
  );

  const items = [
    {
      num: '01',
      title: 'Bối cảnh & Mục tiêu nâng cấp',
      desc: 'Tiếp thu góp ý của Giảng viên, phân tích hạn chế bản MVP ban đầu và định hướng Linear × Notion × Monday.',
      owner: 'Phạm Chí Dũng',
    },
    {
      num: '02',
      title: 'Kiến trúc hệ thống & CSDL',
      desc: 'Kiến trúc tinh gọn Express + Prisma/SQLite + Vite React + Capacitor; 13 bảng CSDL và bảo mật RBAC.',
      owner: 'Phạm Chí Dũng',
    },
    {
      num: '03',
      title: 'Tài liệu Docs & Cộng tác nhóm',
      desc: 'Hệ thống Tài liệu phân cấp kiểu Notion (TipTap Block Editor), Comment @mention và Hộp thư Inbox.',
      owner: 'Nguyễn Hoàng Nam',
    },
    {
      num: '04',
      title: '5 Góc nhìn Monday & Saved Views',
      desc: 'List, Kanban cảm ứng, Table sửa trực tiếp, Calendar kéo đổi hạn, Timeline Gantt và bộ lọc Saved Views.',
      owner: 'Nguyễn Đình Thanh',
    },
    {
      num: '05',
      title: 'Mobile Android APK & Triển khai Online',
      desc: 'Đóng gói Capacitor Android (evolve-app.apk), giao diện di động & máy chủ HTTPS cố định qua Tailscale Funnel.',
      owner: 'Nguyễn Đình Thanh',
    },
    {
      num: '06',
      title: 'Kiểm thử, Phân công & Demo trực tiếp',
      desc: 'Kết quả 8/8 test API, QA Desktop/Mobile, phân công minh bạch 3 thành viên và kịch bản demo 5 phút.',
      owner: 'Cả 3 thành viên',
    },
  ];

  items.forEach((it, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const x = 0.55 + col * 4.18;
    const y = 1.48 + row * 2.68;
    const w = 3.92;
    const h = 2.4;

    addCard(s, x, y, w, h, { fill: C.lightBg, border: C.border, accentTop: C.red });

    s.addShape(pptx.ShapeType.roundRect, {
      x: x + 0.22,
      y: y + 0.25,
      w: 0.58,
      h: 0.42,
      rectRadius: 0.08,
      fill: { color: C.red },
      line: { type: 'none' },
    });
    s.addText(it.num, {
      x: x + 0.22,
      y: y + 0.25,
      w: 0.58,
      h: 0.42,
      fontFace: FONT,
      fontSize: 14,
      bold: true,
      color: C.white,
      align: 'center',
      valign: 'middle',
    });

    s.addText(it.title, {
      x: x + 0.22,
      y: y + 0.78,
      w: w - 0.44,
      h: 0.48,
      fontFace: FONT,
      fontSize: 13.5,
      bold: true,
      color: C.ink,
    });

    s.addText(it.desc, {
      x: x + 0.22,
      y: y + 1.28,
      w: w - 0.44,
      h: 0.72,
      fontFace: FONT,
      fontSize: 10.5,
      color: C.muted,
      lineSpacingMultiple: 1.2,
    });

    s.addText(`Trình bày: ${it.owner}`, {
      x: x + 0.22,
      y: y + 2.02,
      w: w - 0.44,
      h: 0.25,
      fontFace: FONT,
      fontSize: 9.5,
      bold: true,
      color: C.redDark,
    });
  });
}

// =========================================================================
// SLIDE 3 — BỐI CẢNH, GÓP Ý & MỤC TIÊU NÂNG CẤP
// =========================================================================
{
  const s = pptx.addSlide();
  addHustChrome(
    s,
    3,
    '01 · Bối cảnh & Yêu cầu',
    'Từ bản MVP đơn giản đến nền tảng Evolve hoàn chỉnh',
    'Tiếp thu trực tiếp góp ý của Giảng viên về độ sâu chức năng, tính cộng tác và sản phẩm đa nền tảng',
  );

  // Left comparison box: Before vs After
  addCard(s, 0.55, 1.38, 5.75, 5.42, { fill: C.white, border: C.border });
  s.addShape(pptx.ShapeType.rect, {
    x: 0.55,
    y: 1.38,
    w: 5.75,
    h: 0.46,
    fill: { color: C.navy },
    line: { type: 'none' },
  });
  s.addText('PHÂN TÍCH KHOẢNG TRỐNG & GÓP Ý GIẢNG VIÊN', {
    x: 0.75,
    y: 1.46,
    w: 5.35,
    h: 0.3,
    fontFace: FONT,
    fontSize: 11,
    bold: true,
    color: C.white,
  });

  const gaps = [
    {
      bad: 'Bản MVP cũ chỉ quản lý việc cá nhân (1 ownerId), chưa có làm việc nhóm',
      good: 'Nâng cấp Multi-Workspace, mời thành viên, phân quyền RBAC 3 cấp & Activity Log',
    },
    {
      bad: 'Chưa có thảo luận trên công việc, thiếu tương tác thời gian thực giữa thành viên',
      good: 'Bổ sung Comment thảo luận có @mention tự động gửi thông báo Inbox',
    },
    {
      bad: 'Thiếu khu vực Tài liệu (Docs); mô tả công việc chỉ là ô chữ thuần đơn giản',
      good: 'Xây dựng hệ thống Docs phân cấp cha–con & Block Editor kiểu Notion',
    },
    {
      bad: 'Chỉ có List/Board HTML5 (không kéo được trên điện thoại), chưa có file APK',
      good: '5 góc nhìn Monday (cảm ứng), Saved Views, đóng gói Android APK & Online HTTPS',
    },
  ];

  gaps.forEach((g, idx) => {
    const gy = 2.02 + idx * 1.16;
    s.addShape(pptx.ShapeType.roundRect, {
      x: 0.78,
      y: gy,
      w: 5.3,
      h: 1.02,
      rectRadius: 0.08,
      fill: { color: C.lightBg },
      line: { color: C.border, width: 0.75 },
    });
    s.addText(`✖  Trước: ${g.bad}`, {
      x: 0.94,
      y: gy + 0.08,
      w: 4.98,
      h: 0.4,
      fontFace: FONT,
      fontSize: 10,
      color: C.muted,
    });
    s.addText(`✔  Sau: ${g.good}`, {
      x: 0.94,
      y: gy + 0.5,
      w: 4.98,
      h: 0.44,
      fontFace: FONT,
      fontSize: 10.5,
      bold: true,
      color: C.redDark,
    });
  });

  // Right 4 Pillars
  const pillars = [
    {
      tag: 'TRỤ CỘT 1 · CỘNG TÁC NHÓM',
      title: 'Workspace, Phân quyền RBAC & Activity',
      body: 'Hỗ trợ nhiều không gian làm việc tách biệt; phân quyền Owner / Member / Viewer chặt chẽ; bảng tổng quan KPI & nhật ký thay đổi tự động.',
      accent: C.red,
    },
    {
      tag: 'TRỤ CỘT 2 · THAM KHẢO MONDAY.COM',
      title: '5 Góc nhìn công việc & Saved Views',
      body: 'Chuyển mượt giữa List, Board cảm ứng, Table sửa trực tiếp trong ô, Calendar kéo đổi hạn và Timeline Gantt; lưu tổ hợp bộ lọc dùng lại 1 chạm.',
      accent: 'D97706',
    },
    {
      tag: 'TRỤ CỘT 3 · THAM KHẢO NOTION',
      title: 'Tài liệu Docs phân cấp & Block Editor',
      body: 'Cây trang cha–con, soạn thảo khối lệnh "/", checklist, bảng biểu, callout, code block, tự động lưu và liên kết 2 chiều tới Issue.',
      accent: '0F766E',
    },
    {
      tag: 'TRỤ CỘT 4 · ĐA NỀN TẢNG',
      title: 'Comment @mention, Inbox & Android APK',
      body: 'Thảo luận có gợi ý @mention nổ thông báo Inbox tức thì; đóng gói Capacitor thành file evolve-app.apk đồng bộ dữ liệu Online 24/7.',
      accent: C.blue,
    },
  ];

  pillars.forEach((p, idx) => {
    const py = 1.38 + idx * 1.39;
    addCard(s, 6.55, py, 6.28, 1.25, { fill: C.lightBg, border: C.border, accentLeft: p.accent });
    s.addText(p.tag, {
      x: 6.78,
      y: py + 0.1,
      w: 5.8,
      h: 0.22,
      fontFace: FONT,
      fontSize: 9,
      bold: true,
      color: p.accent,
    });
    s.addText(p.title, {
      x: 6.78,
      y: py + 0.32,
      w: 5.8,
      h: 0.3,
      fontFace: FONT,
      fontSize: 13,
      bold: true,
      color: C.ink,
    });
    s.addText(p.body, {
      x: 6.78,
      y: py + 0.64,
      w: 5.85,
      h: 0.54,
      fontFace: FONT,
      fontSize: 10,
      color: C.muted,
      lineSpacingMultiple: 1.15,
    });
  });
}

// =========================================================================
// SLIDE 4 — KIẾN TRÚC HỆ THỐNG & CÔNG NGHỆ
// =========================================================================
{
  const s = pptx.addSlide();
  addHustChrome(
    s,
    4,
    '02 · Kiến trúc & Công nghệ',
    'Kiến trúc hệ thống thống nhất (Web ↔ API ↔ Mobile APK)',
    'Thiết kế tinh gọn một codebase frontend cho cả Web và Android APK, một máy chủ hợp nhất không cần Docker',
  );

  // Diagram Zone (y: 1.4 .. 4.75)
  addCard(s, 0.55, 1.38, 12.28, 3.38, { fill: C.white, border: C.border });

  // Layer 1: Clients (Left)
  addCard(s, 0.82, 1.65, 3.25, 1.25, { fill: C.redSoft, border: C.redBorder, accentLeft: C.red });
  s.addText('🌐  WEB APPLICATION (SPA)', {
    x: 1.02,
    y: 1.75,
    w: 2.9,
    h: 0.28,
    fontFace: FONT,
    fontSize: 11,
    bold: true,
    color: C.redDark,
  });
  s.addText('Vite 6 · React 19 · TypeScript\nTailwind v4 · Zustand · TipTap\n@dnd-kit (Chuột + Cảm ứng)', {
    x: 1.02,
    y: 2.06,
    w: 2.9,
    h: 0.76,
    fontFace: FONT,
    fontSize: 9.8,
    color: C.ink,
    lineSpacingMultiple: 1.2,
  });

  addCard(s, 0.82, 3.15, 3.25, 1.3, { fill: C.blueBg, border: 'BFDBFE', accentLeft: C.blue });
  s.addText('📱  ANDROID MOBILE APK', {
    x: 1.02,
    y: 3.25,
    w: 2.9,
    h: 0.28,
    fontFace: FONT,
    fontSize: 11,
    bold: true,
    color: C.blue,
  });
  s.addText('Capacitor 6 · Android SDK 34\nevolve-app.apk (3,9 MB)\nStatusBar · Back Button · Server URL', {
    x: 1.02,
    y: 3.56,
    w: 2.9,
    h: 0.8,
    fontFace: FONT,
    fontSize: 9.8,
    color: C.ink,
    lineSpacingMultiple: 1.2,
  });

  // Arrows Client -> Gateway
  s.addText('HTTPS / JSON\nJWT + WorkspaceId\n──────────▶', {
    x: 4.12,
    y: 2.65,
    w: 1.5,
    h: 0.8,
    fontFace: FONT,
    fontSize: 9,
    bold: true,
    color: C.red,
    align: 'center',
    valign: 'middle',
  });

  // Layer 2: Online Gateway + Backend Server (Center)
  addCard(s, 5.68, 1.65, 3.65, 2.8, { fill: C.navy, border: '334155' });
  s.addShape(pptx.ShapeType.roundRect, {
    x: 5.9,
    y: 1.82,
    w: 3.2,
    h: 0.56,
    rectRadius: 0.08,
    fill: { color: C.red },
    line: { type: 'none' },
  });
  s.addText('Tailscale Funnel HTTPS (443)\ndesktop-99g4oqt.tail958814.ts.net', {
    x: 5.9,
    y: 1.84,
    w: 3.2,
    h: 0.52,
    fontFace: FONT,
    fontSize: 9.5,
    bold: true,
    color: C.white,
    align: 'center',
    valign: 'middle',
  });

  s.addText('BACKEND REST API (EXPRESS 5)', {
    x: 5.9,
    y: 2.52,
    w: 3.2,
    h: 0.28,
    fontFace: FONT,
    fontSize: 10.5,
    bold: true,
    color: C.gold,
  });
  s.addText(
    '• Node.js 26 + TypeScript + Zod Validation\n• Auth JWT (14 ngày) + bcryptjs\n• RBAC Guard (OWNER / MEMBER / VIEWER)\n• Phục vụ đồng thời /api/* & Web dist/\n• Swagger OpenAPI UI tại /api/docs-ui',
    {
      x: 5.9,
      y: 2.84,
      w: 3.25,
      h: 1.48,
      fontFace: FONT,
      fontSize: 9.5,
      color: 'E2E8F0',
      lineSpacingMultiple: 1.25,
    },
  );

  // Arrow Backend -> DB
  s.addText('Prisma ORM\n──────▶', {
    x: 9.38,
    y: 2.72,
    w: 1.0,
    h: 0.65,
    fontFace: FONT,
    fontSize: 9,
    bold: true,
    color: C.ink,
    align: 'center',
    valign: 'middle',
  });

  // Layer 3: Database (Right)
  addCard(s, 10.42, 1.95, 2.15, 2.2, { fill: C.greenBg, border: '86EFAC', accentTop: C.green });
  s.addText('🗄️  DATABASE', {
    x: 10.55,
    y: 2.15,
    w: 1.9,
    h: 0.3,
    fontFace: FONT,
    fontSize: 11,
    bold: true,
    color: C.green,
    align: 'center',
  });
  s.addText('Prisma 6 + SQLite\n\n13 bảng quan hệ\nKhóa ngoại Cascade\nDữ liệu mẫu 4 users,\n2 workspaces', {
    x: 10.55,
    y: 2.52,
    w: 1.9,
    h: 1.45,
    fontFace: FONT,
    fontSize: 9.8,
    color: C.ink,
    align: 'center',
    lineSpacingMultiple: 1.2,
  });

  // Bottom 4 Engineering Strengths
  const reasons = [
    {
      title: '100% Đồng bộ Web & APK',
      text: 'Capacitor đóng gói trực tiếp Web SPA responsive: mọi nâng cấp tính năng trên Web đều tự động có mặt trên ứng dụng Android.',
    },
    {
      title: 'Tối ưu Kéo thả Cảm ứng',
      text: 'Thay HTML5 DnD cũ bằng @dnd-kit (MouseSensor + TouchSensor), kéo thả mượt trên cả máy tính lẫn màn hình cảm ứng.',
    },
    {
      title: 'Không phụ thuộc Docker',
      text: 'SQLite qua Prisma giúp triển khai 1 lệnh trên mọi máy tính Windows/Linux, dễ bảo trì và có thể chuyển sang PostgreSQL dễ dàng.',
    },
    {
      title: 'Máy chủ Online HTTPS thật',
      text: 'Tailscale Funnel tạo link HTTPS cố định có SSL tự động, giúp điện thoại 4G truy cập trực tiếp vào PC mà không cần mở port modem.',
    },
  ];

  reasons.forEach((r, idx) => {
    const rx = 0.55 + idx * 3.12;
    addCard(s, rx, 4.98, 2.94, 1.85, { fill: C.lightBg, border: C.border, accentTop: C.red });
    s.addText(r.title, {
      x: rx + 0.16,
      y: 5.14,
      w: 2.62,
      h: 0.34,
      fontFace: FONT,
      fontSize: 11.5,
      bold: true,
      color: C.redDark,
    });
    s.addText(r.text, {
      x: rx + 0.16,
      y: 5.52,
      w: 2.62,
      h: 1.18,
      fontFace: FONT,
      fontSize: 9.8,
      color: C.muted,
      lineSpacingMultiple: 1.2,
    });
  });
}

// =========================================================================
// SLIDE 5 — CƠ SỞ DỮ LIỆU (12 BẢNG) & THIẾT KẾ REST API
// =========================================================================
{
  const s = pptx.addSlide();
  addHustChrome(
    s,
    5,
    '02 · Cơ sở dữ liệu & API',
    'Thiết kế 13 bảng dữ liệu Prisma & Hệ thống REST API',
    'Chuẩn hóa dữ liệu quan hệ, phân tách theo Workspace và tự động hóa Activity & Notification',
  );

  // Left: 4 Entity Group Cards (12 tables)
  const groups = [
    {
      title: 'Nhóm 1 · Người dùng & Workspace (4 bảng)',
      tables: 'User · Workspace · WorkspaceMember · Activity',
      detail: 'Quản lý tài khoản, vai trò OWNER / MEMBER / VIEWER theo từng workspace và nhật ký hành động JSON.',
      color: C.red,
    },
    {
      title: 'Nhóm 2 · Dự án & Công việc (4 bảng)',
      tables: 'Project · Issue · Label · IssueLabel',
      detail: 'Mã tự tăng theo dự án (EVO-1, MOB-1), fractional rank sắp xếp Kanban, startDate / dueDate, nhãn theo workspace.',
      color: 'D97706',
    },
    {
      title: 'Nhóm 3 · Tài liệu Notion (2 bảng)',
      tables: 'DocPage (self-relation parentId) · DocIssueLink',
      detail: 'Lưu cây trang cha–con không giới hạn tầng, nội dung JSON TipTap Block và bảng trung gian liên kết Doc ↔ Issue.',
      color: '0F766E',
    },
    {
      title: 'Nhóm 4 · Thảo luận & Góc nhìn (3 → hoàn chỉnh 12 bảng)',
      tables: 'Comment · Notification · SavedView',
      detail: 'Bình luận gắn Issue hoặc Doc kèm danh sách mentions, thông báo Inbox có readAt và cấu hình SavedView JSON.',
      color: C.blue,
    },
  ];

  // Fix label accuracy: 4+4+2+3 = 13? Wait let's count exact models in schema.prisma:
  // User(1), Workspace(2), WorkspaceMember(3), Project(4), Issue(5), Label(6), IssueLabel(7),
  // DocPage(8), DocIssueLink(9), Comment(10), Notification(11), SavedView(12), Activity(13) -> 13 models!
  groups[3].title = 'Nhóm 4 · Thảo luận, Thông báo & Góc nhìn (3 bảng)';

  s.addText('CẤU TRÚC 13 MODEL PRISMA (SCHEMA.PRISMA)', {
    x: 0.55,
    y: 1.32,
    w: 6.0,
    h: 0.25,
    fontFace: FONT,
    fontSize: 10,
    bold: true,
    color: C.red,
  });

  groups.forEach((g, idx) => {
    const gy = 1.62 + idx * 1.32;
    addCard(s, 0.55, gy, 6.05, 1.18, { fill: C.lightBg, border: C.border, accentLeft: g.color });
    s.addText(g.title, {
      x: 0.76,
      y: gy + 0.08,
      w: 5.65,
      h: 0.26,
      fontFace: FONT,
      fontSize: 11,
      bold: true,
      color: C.ink,
    });
    s.addText(g.tables, {
      x: 0.76,
      y: gy + 0.35,
      w: 5.65,
      h: 0.26,
      fontFace: 'Consolas',
      fontSize: 10,
      bold: true,
      color: g.color,
    });
    s.addText(g.detail, {
      x: 0.76,
      y: gy + 0.62,
      w: 5.65,
      h: 0.5,
      fontFace: FONT,
      fontSize: 9.5,
      color: C.muted,
      lineSpacingMultiple: 1.15,
    });
  });

  // Right: REST API Table + Security Box
  s.addText('CÁC NHÓM REST API CHÍNH (SWAGGER /API/DOCS-UI)', {
    x: 6.85,
    y: 1.32,
    w: 5.95,
    h: 0.25,
    fontFace: FONT,
    fontSize: 10,
    bold: true,
    color: C.red,
  });

  s.addTable(
    [
      [
        { text: 'Endpoint', options: { bold: true, color: C.white, fill: { color: C.navy } } },
        { text: 'Chức năng & Phân quyền', options: { bold: true, color: C.white, fill: { color: C.navy } } },
      ],
      [
        { text: '/api/auth/*', options: { fontFace: 'Consolas', bold: true, color: C.redDark } },
        { text: 'Đăng ký (tự tạo Workspace), Đăng nhập JWT, /me', options: { color: C.ink } },
      ],
      [
        { text: '/api/workspaces/*', options: { fontFace: 'Consolas', bold: true, color: C.redDark } },
        { text: 'CRUD Workspace, Mời/đổi quyền RBAC (OWNER), Analytics, Activity', options: { color: C.ink } },
      ],
      [
        { text: '/api/projects, /labels', options: { fontFace: 'Consolas', bold: true, color: C.redDark } },
        { text: 'Quản lý dự án & nhãn phân loại theo Workspace (MEMBER+)', options: { color: C.ink } },
      ],
      [
        { text: '/api/issues + /move', options: { fontFace: 'Consolas', bold: true, color: C.redDark } },
        { text: 'CRUD, lọc đa tiêu chí, kéo thả Kanban rank, lịch sử issue', options: { color: C.ink } },
      ],
      [
        { text: '/api/docs + /links', options: { fontFace: 'Consolas', bold: true, color: C.redDark } },
        { text: 'Cây trang cha–con, lưu JSON TipTap, liên kết Doc ↔ Issue', options: { color: C.ink } },
      ],
      [
        { text: '/api/comments', options: { fontFace: 'Consolas', bold: true, color: C.redDark } },
        { text: 'Bình luận trên Issue/Doc, tự động phân tích @mention', options: { color: C.ink } },
      ],
      [
        { text: '/api/notifications', options: { fontFace: 'Consolas', bold: true, color: C.redDark } },
        { text: 'Hộp thư Inbox, đếm chưa đọc, đánh dấu đọc / đọc hết', options: { color: C.ink } },
      ],
      [
        { text: '/api/views', options: { fontFace: 'Consolas', bold: true, color: C.redDark } },
        { text: 'Lưu & khôi phục Saved Views (List/Board/Table/Calendar/Timeline)', options: { color: C.ink } },
      ],
    ],
    {
      x: 6.85,
      y: 1.62,
      w: 5.98,
      colW: [1.95, 4.03],
      rowH: [0.36, 0.42, 0.48, 0.42, 0.46, 0.44, 0.42, 0.42, 0.46],
      fontFace: FONT,
      fontSize: 9.5,
      border: { type: 'solid', pt: 0.75, color: C.border },
      valign: 'middle',
      fill: { color: C.white },
    },
  );

  // Security Highlight Strip
  addCard(s, 6.85, 5.62, 5.98, 1.15, { fill: C.redSoft, border: C.redBorder, accentLeft: C.red });
  s.addText('Cơ chế Bảo mật & Cô lập dữ liệu chéo', {
    x: 7.08,
    y: 5.72,
    w: 5.5,
    h: 0.28,
    fontFace: FONT,
    fontSize: 11,
    bold: true,
    color: C.redDark,
  });
  s.addText(
    'Mọi request đều đi qua middleware requireAuth + requireWorkspace(minRole): kiểm tra thành viên theo header X-Workspace-Id. Người ngoài Workspace hoặc tài khoản VIEWER cố tình gửi request sửa/xóa sẽ bị chặn ngay bằng HTTP 403.',
    {
      x: 7.08,
      y: 6.02,
      w: 5.55,
      h: 0.68,
      fontFace: FONT,
      fontSize: 9.5,
      color: C.ink,
      lineSpacingMultiple: 1.2,
    },
  );
}

// =========================================================================
// SLIDE 6 — TRỤ CỘT 1: WORKSPACE, RBAC & TỔNG QUAN (REAL SCREENSHOT)
// =========================================================================
{
  const s = pptx.addSlide();
  addHustChrome(
    s,
    6,
    '03 · Trụ cột 1 — Cộng tác nhóm',
    'Multi-Workspace, Phân quyền RBAC & Bảng điều khiển Tổng quan',
    'Chuyển đổi không gian làm việc tức thì, quản trị vai trò chặt chẽ và theo dõi KPI dự án trực quan',
  );

  addBrowserFrame(s, path.join(ASSETS, 'overview.png'), 0.62, 1.48, 7.35, 'Evolve · Bảng điều khiển Tổng quan');

  const feats = [
    {
      t: 'Chuyển đổi & Cô lập nhiều Workspace',
      d: 'Tạo nhiều không gian (VD: Nhóm Đồ Án & Cá nhân). Dữ liệu Dự án, Công việc, Tài liệu, Nhãn và Hộp thư được tách biệt 100%.',
    },
    {
      t: 'Phân quyền RBAC 3 cấp rõ ràng',
      d: 'OWNER quản trị thành viên & cài đặt · MEMBER tạo/sửa/xóa tài nguyên · VIEWER chỉ xem & góp ý bình luận (thích hợp cho GVHD/khách).',
    },
    {
      t: 'Dashboard KPI & Tiến độ thời gian thực',
      d: 'Thống kê tức thời tổng số việc, đang chạy, hoàn thành, quá hạn, thanh phân bổ trạng thái, tiến độ từng dự án và tải công việc thành viên.',
    },
    {
      t: 'Nhật ký hoạt động (Activity Audit Trail)',
      d: 'Tự động ghi vết ai tạo, sửa, kéo cột, bình luận hay mời thành viên vào lúc nào trên cả cấp Workspace lẫn từng Issue.',
    },
  ];

  feats.forEach((f, idx) => {
    const fy = 1.44 + idx * 1.32;
    addCard(s, 8.28, fy, 4.55, 1.2, { fill: C.lightBg, border: C.border, accentLeft: idx === 0 ? C.red : C.navySoft });
    s.addText(f.t, {
      x: 8.48,
      y: fy + 0.1,
      w: 4.2,
      h: 0.28,
      fontFace: FONT,
      fontSize: 11.5,
      bold: true,
      color: C.ink,
    });
    s.addText(f.d, {
      x: 8.48,
      y: fy + 0.4,
      w: 4.2,
      h: 0.72,
      fontFace: FONT,
      fontSize: 9.6,
      color: C.muted,
      lineSpacingMultiple: 1.18,
    });
  });
}

// =========================================================================
// SLIDE 7 — TRỤ CỘT 2: 5 GÓC NHÌN MONDAY.COM & SAVED VIEWS
// =========================================================================
{
  const s = pptx.addSlide();
  addHustChrome(
    s,
    7,
    '03 · Trụ cột 2 — Tham khảo Monday.com',
    '5 Góc nhìn công việc linh hoạt & Saved Views',
    'Một tập dữ liệu duy nhất — hiển thị theo 5 góc nhìn chuyên sâu, hỗ trợ kéo thả cảm ứng và lưu bộ lọc 1 chạm',
  );

  // Two stacked real screenshots on left (Timeline + Calendar) with crisp bottom margin
  addBrowserFrame(s, path.join(ASSETS, 'timeline.png'), 0.62, 1.42, 4.62, 'Timeline Gantt (kéo dời & kéo dài lịch)');
  addBrowserFrame(s, path.join(ASSETS, 'calendar.png'), 2.38, 3.56, 4.62, 'Calendar (kéo thả thẻ đổi ngày hạn)');

  // Right: 5 View Breakdown + Saved Views
  const views = [
    { name: '1. List View', desc: 'Nhóm theo 5 trạng thái thu gọn được, đổi trạng thái nhanh & xem hạn chót.' },
    { name: '2. Kanban Board', desc: '5 cột kéo thả mượt bằng @dnd-kit (hỗ trợ cả chuột lẫn cảm ứng điện thoại).' },
    { name: '3. Table View (Monday)', desc: 'Sửa trực tiếp tiêu đề, trạng thái, ưu tiên, người làm & ngày ngay trên ô; sắp xếp theo cột.' },
    { name: '4. Calendar View', desc: 'Lịch tháng trực quan theo dueDate; kéo thả thẻ sang ngày khác để dời hạn.' },
    { name: '5. Timeline (Gantt)', desc: 'Thanh ngang từ startDate → dueDate, vạch Hôm nay, kéo thanh hoặc kéo mép đổi lịch.' },
    { name: '★ Saved Views & Ctrl+K', desc: 'Lưu tổ hợp View + Bộ lọc thành nút preset; phím tắt Ctrl+K tìm xuyên suốt Issue, Docs & Project.' },
  ];

  views.forEach((v, idx) => {
    const vy = 1.42 + idx * 0.9;
    const isStar = idx === 5;
    addCard(s, 7.45, vy, 5.38, 0.8, {
      fill: isStar ? C.redSoft : C.lightBg,
      border: isStar ? C.redBorder : C.border,
      accentLeft: isStar ? C.red : C.copper,
    });
    s.addText(v.name, {
      x: 7.64,
      y: vy + 0.08,
      w: 5.05,
      h: 0.25,
      fontFace: FONT,
      fontSize: 11,
      bold: true,
      color: isStar ? C.redDark : C.ink,
    });
    s.addText(v.desc, {
      x: 7.64,
      y: vy + 0.34,
      w: 5.05,
      h: 0.4,
      fontFace: FONT,
      fontSize: 9.5,
      color: C.muted,
      lineSpacingMultiple: 1.15,
    });
  });
}

// =========================================================================
// SLIDE 8 — TRỤ CỘT 3: TÀI LIỆU DOCS KIỂU NOTION
// =========================================================================
{
  const s = pptx.addSlide();
  addHustChrome(
    s,
    8,
    '03 · Trụ cột 3 — Tham khảo Notion',
    'Hệ thống Tài liệu (Docs) phân cấp & Trình soạn thảo Block',
    'Đáp ứng trọn vẹn yêu cầu "Tài liệu" của Giảng viên với trải nghiệm soạn thảo khối và liên kết trực tiếp tới công việc',
  );

  addBrowserFrame(s, path.join(ASSETS, 'docs.png'), 0.62, 1.48, 7.35, 'Evolve Docs · Cây tài liệu + TipTap Block Editor');

  const docFeats = [
    {
      t: 'Cây trang phân cấp Cha – Con',
      d: 'Tổ chức tài liệu theo thư mục đa tầng (Sổ tay → Kiến trúc / Kịch bản Demo; Biên bản họp → Họp tuần), hỗ trợ tìm kiếm nhanh & gắn Dự án.',
    },
    {
      t: 'Trình soạn thảo Block Editor (TipTap)',
      d: 'Gõ phím "/" hoặc bấm "+ Khối" để chèn Heading 1–3, Checklist tương tác, Callout Quote, Code Block, Bảng 3×3 và đường kẻ phân cách.',
    },
    {
      t: 'Tự động lưu & Tùy biến giao diện trang',
      d: 'Tự động đồng bộ nội dung JSON sau 650ms (tránh mất dữ liệu), cho phép đổi Emoji biểu tượng và ảnh bìa gradient cho từng tài liệu.',
    },
    {
      t: 'Liên kết 2 chiều Doc ↔ Issue & Thảo luận',
      d: 'Gắn trực tiếp các công việc vào trang tài liệu (hiển thị trạng thái sống), đồng thời hỗ trợ bình luận @mention ngay cuối mỗi trang Docs.',
    },
  ];

  docFeats.forEach((f, idx) => {
    const fy = 1.44 + idx * 1.32;
    addCard(s, 8.28, fy, 4.55, 1.2, { fill: C.lightBg, border: C.border, accentLeft: idx % 2 === 0 ? '0F766E' : C.red });
    s.addText(f.t, {
      x: 8.48,
      y: fy + 0.1,
      w: 4.2,
      h: 0.28,
      fontFace: FONT,
      fontSize: 11.5,
      bold: true,
      color: C.ink,
    });
    s.addText(f.d, {
      x: 8.48,
      y: fy + 0.4,
      w: 4.2,
      h: 0.72,
      fontFace: FONT,
      fontSize: 9.6,
      color: C.muted,
      lineSpacingMultiple: 1.18,
    });
  });
}

// =========================================================================
// SLIDE 9 — TRỤ CỘT 4: COMMENT @MENTION & HỘP THƯ INBOX
// =========================================================================
{
  const s = pptx.addSlide();
  addHustChrome(
    s,
    9,
    '03 · Trụ cột 4 — Thảo luận & Thông báo',
    'Comment thảo luận @mention & Hộp thư Inbox tập trung',
    'Kết nối trao đổi nhóm tức thời ngay trong ngữ cảnh từng công việc và tài liệu',
  );

  addBrowserFrame(s, path.join(ASSETS, 'issue-detail.png'), 0.62, 1.44, 5.85, 'Chi tiết Issue · Block Editor + Comment @mention');
  addBrowserFrame(s, path.join(ASSETS, 'inbox.png'), 6.86, 1.44, 5.85, 'Hộp thư Inbox · Thông báo chưa đọc & Điều hướng nhanh');

  // Bottom 3-step collaboration flow
  const flow = [
    {
      step: 'BƯỚC 1 · THẢO LUẬN & @MENTION',
      text: 'Gõ "@" trong khung bình luận của Issue hoặc Docs để mở popup chọn thành viên. Hỗ trợ sửa, xóa bình luận và tô sáng tên người được nhắc.',
    },
    {
      step: 'BƯỚC 2 · TỰ ĐỘNG SINH NOTIFICATION',
      text: 'Backend tự động phân tích danh sách @mention, người được giao việc, tác giả tài liệu để tạo thông báo Inbox và ghi nhận Activity.',
    },
    {
      step: 'BƯỚC 3 · INBOX ĐỒNG BỘ WEB & MOBILE',
      text: 'Hiển thị badge số tin chưa đọc trên Sidebar và Bottom Nav điện thoại; lọc Chưa đọc, đánh dấu Đọc hết và bấm nhảy thẳng tới đối tượng.',
    },
  ];

  flow.forEach((fl, idx) => {
    const fx = 0.55 + idx * 4.18;
    addCard(s, fx, 5.52, 3.92, 1.32, { fill: C.lightBg, border: C.border, accentTop: C.red });
    s.addText(fl.step, {
      x: fx + 0.16,
      y: 5.64,
      w: 3.6,
      h: 0.24,
      fontFace: FONT,
      fontSize: 9.5,
      bold: true,
      color: C.red,
    });
    s.addText(fl.text, {
      x: fx + 0.16,
      y: 5.9,
      w: 3.6,
      h: 0.85,
      fontFace: FONT,
      fontSize: 9.5,
      color: C.muted,
      lineSpacingMultiple: 1.18,
    });
  });
}

// =========================================================================
// SLIDE 10 — MOBILE ANDROID APK & TRIỂN KHAI ONLINE HTTPS
// =========================================================================
{
  const s = pptx.addSlide();
  addHustChrome(
    s,
    10,
    '04 · Di động & Triển khai Online',
    'Ứng dụng Android APK & Máy chủ HTTPS Online',
    'Đóng gói Capacitor Android chạy độc lập trên điện thoại thật, kết nối trực tiếp máy chủ HTTPS cố định 24/7',
  );

  // Two real mobile phone frames side-by-side
  addPhoneFrame(s, path.join(ASSETS, 'mobile-list.png'), 0.72, 1.62, 4.55, 'Mobile · Danh sách & Bottom Nav');
  addPhoneFrame(s, path.join(ASSETS, 'mobile-board.png'), 3.45, 1.62, 4.55, 'Mobile · Kanban Board cảm ứng');

  // Right engineering & deployment panel
  addCard(s, 6.25, 1.44, 6.58, 2.65, { fill: C.lightBg, border: C.border, accentLeft: C.red });
  s.addText('📱  ĐÓNG GÓI ANDROID APK (CAPACITOR 6 · SDK 34)', {
    x: 6.48,
    y: 1.56,
    w: 6.15,
    h: 0.3,
    fontFace: FONT,
    fontSize: 12,
    bold: true,
    color: C.redDark,
  });
  s.addText(
    '• Package: dev.evolve.workspace  |  File: evolve-app.apk (~3,9 MB, Android 5.1+).\n• Thanh điều hướng đáy (Bottom Navigation Bar) thao tác 1 ngón tay, kèm Drawer chuyển Workspace & badge Inbox chưa đọc.\n• Hỗ trợ nút Back vật lý Android, thanh trạng thái tối (StatusBar), Adaptive Icon thương hiệu Evolve và kéo thả cảm ứng.\n• Tích hợp nút "Cấu hình Server" ngay màn hình đăng nhập để chuyển nhanh giữa Online HTTPS và mạng LAN Wi-Fi.',
    {
      x: 6.48,
      y: 1.92,
      w: 6.15,
      h: 2.05,
      fontFace: FONT,
      fontSize: 10.2,
      color: C.ink,
      lineSpacingMultiple: 1.32,
    },
  );

  addCard(s, 6.25, 4.3, 6.58, 2.52, { fill: C.navy, border: '334155' });
  s.addText('🌐  TRIỂN KHAI ONLINE HTTPS TỪ MÁY CHỦ CÁ NHÂN', {
    x: 6.48,
    y: 4.44,
    w: 6.15,
    h: 0.3,
    fontFace: FONT,
    fontSize: 12,
    bold: true,
    color: C.gold,
  });
  s.addShape(pptx.ShapeType.roundRect, {
    x: 6.48,
    y: 4.82,
    w: 6.1,
    h: 0.44,
    rectRadius: 0.08,
    fill: { color: C.red },
    line: { type: 'none' },
  });
  s.addText('https://desktop-99g4oqt.tail958814.ts.net', {
    x: 6.48,
    y: 4.82,
    w: 6.1,
    h: 0.44,
    fontFace: 'Consolas',
    fontSize: 12.5,
    bold: true,
    color: C.white,
    align: 'center',
    valign: 'middle',
  });
  s.addText(
    '• Sử dụng Tailscale Funnel mở cổng HTTPS công khai (SSL tự động), không đổi tên miền sau khi khởi động lại máy.\n• Gắn cứng sẵn URL HTTPS vào evolve-app.apk: cài lên điện thoại dùng 4G hay Wi-Fi ở giảng đường đều đồng bộ dữ liệu tức thì với Web.\n• Kèm script start-evolve-server.bat khởi động máy chủ trong 1 cú nhấp chuột.',
    {
      x: 6.48,
      y: 5.38,
      w: 6.15,
      h: 1.32,
      fontFace: FONT,
      fontSize: 10,
      color: 'E2E8F0',
      lineSpacingMultiple: 1.28,
    },
  );
}

// =========================================================================
// SLIDE 11 — KIỂM THỬ & KẾT QUẢ ĐẠT ĐƯỢC
// =========================================================================
{
  const s = pptx.addSlide();
  addHustChrome(
    s,
    11,
    '05 · Kiểm thử & Đánh giá',
    'Kết quả kiểm thử hệ thống & Chất lượng sản phẩm',
    'Kiểm chứng toàn diện từ API tự động, trình duyệt thực tế Desktop/Mobile đến build file APK & truy cập HTTPS online',
  );

  // 4 Big KPI Stat Cards
  const kpis = [
    { val: '8 / 8', lbl: 'API Integration Tests PASS', sub: 'Vitest + Supertest (286ms)', color: C.green },
    { val: '0 lỗi', lbl: 'TypeScript & Console', sub: 'Strict TS cả Server & Web', color: C.red },
    { val: '5 + Docs', lbl: 'Góc nhìn & Tài liệu', sub: 'List · Board · Table · Cal · Gantt', color: 'D97706' },
    { val: '3,9 MB', lbl: 'Android APK chuẩn SDK 34', sub: 'Xác thực aapt2 · HTTPS 200 OK', color: C.blue },
  ];

  kpis.forEach((k, idx) => {
    const kx = 0.55 + idx * 3.12;
    addCard(s, kx, 1.42, 2.94, 1.48, { fill: C.lightBg, border: C.border, accentTop: k.color });
    s.addText(k.val, {
      x: kx + 0.15,
      y: 1.58,
      w: 2.64,
      h: 0.52,
      fontFace: FONT,
      fontSize: 26,
      bold: true,
      color: k.color,
      align: 'center',
    });
    s.addText(k.lbl, {
      x: kx + 0.15,
      y: 2.12,
      w: 2.64,
      h: 0.3,
      fontFace: FONT,
      fontSize: 11,
      bold: true,
      color: C.ink,
      align: 'center',
    });
    s.addText(k.sub, {
      x: kx + 0.15,
      y: 2.44,
      w: 2.64,
      h: 0.28,
      fontFace: FONT,
      fontSize: 9.5,
      color: C.muted,
      align: 'center',
    });
  });

  // Verification Matrix Table
  s.addTable(
    [
      [
        { text: 'Hạng mục kiểm thử', options: { bold: true, color: C.white, fill: { color: C.red } } },
        { text: 'Phạm vi & Kịch bản thực tế', options: { bold: true, color: C.white, fill: { color: C.red } } },
        { text: 'Kết quả', options: { bold: true, color: C.white, fill: { color: C.red }, align: 'center' } },
      ],
      [
        { text: 'Bảo mật & RBAC', options: { bold: true, color: C.ink } },
        { text: 'Đăng nhập 3 vai trò (Owner/Member/Viewer), chặn đọc chéo Workspace (403), chặn Viewer ghi dữ liệu (403)', options: { color: C.ink } },
        { text: 'ĐẠT 100%', options: { bold: true, color: C.green, align: 'center', fill: { color: C.greenBg } } },
      ],
      [
        { text: '5 Góc nhìn & Saved Views', options: { bold: true, color: C.ink } },
        { text: 'Chuyển mượt List/Board/Table/Calendar/Timeline, kéo Kanban /move lưu DB, lọc Saved Views giữ đúng số liệu', options: { color: C.ink } },
        { text: 'ĐẠT 100%', options: { bold: true, color: C.green, align: 'center', fill: { color: C.greenBg } } },
      ],
      [
        { text: 'Notion Docs & @mention', options: { bold: true, color: C.ink } },
        { text: 'Cây trang cha–con, TipTap block + bảng + checklist, liên kết Issue, comment @Trần Thị Bình nổ thông báo Inbox', options: { color: C.ink } },
        { text: 'ĐẠT 100%', options: { bold: true, color: C.green, align: 'center', fill: { color: C.greenBg } } },
      ],
      [
        { text: 'Responsive Mobile (390×844)', options: { bold: true, color: C.ink } },
        { text: 'Kiểm thử trình duyệt khung 390×844: không tràn ngang, tiêu đề nhiều dòng dễ đọc, Bottom Nav + 5 tab vừa khít', options: { color: C.ink } },
        { text: 'ĐẠT 100%', options: { bold: true, color: C.green, align: 'center', fill: { color: C.greenBg } } },
      ],
      [
        { text: 'Build APK & Online HTTPS', options: { bold: true, color: C.ink } },
        { text: 'Gradle assembleDebug thành công, kiểm tra aapt2, truy cập HTTPS công khai /api/health và /issues trả HTTP 200', options: { color: C.ink } },
        { text: 'ĐẠT 100%', options: { bold: true, color: C.green, align: 'center', fill: { color: C.greenBg } } },
      ],
    ],
    {
      x: 0.55,
      y: 3.16,
      w: 12.28,
      colW: [2.75, 8.03, 1.5],
      rowH: [0.42, 0.62, 0.62, 0.62, 0.62, 0.62],
      fontFace: FONT,
      fontSize: 10.5,
      border: { type: 'solid', pt: 0.75, color: C.border },
      valign: 'middle',
      fill: { color: C.white },
    },
  );
}

// =========================================================================
// SLIDE 12 — PHÂN CÔNG CÔNG VIỆC CÂN BẰNG (3 THÀNH VIÊN ĐỀU VUI!)
// =========================================================================
{
  const s = pptx.addSlide();
  addHustChrome(
    s,
    12,
    '05 · Tổ chức nhóm & Đóng góp',
    'Phân công công việc nhóm (3 thành viên)',
    'Phân chia rõ trách nhiệm theo từng module cốt lõi — khối lượng cân bằng (34% · 33% · 33%), phối hợp chặt chẽ',
  );

  const members = [
    {
      name: 'Phạm Chí Dũng',
      mssv: '20250922E',
      role: 'Nhóm trưởng · Backend API & Bảo mật',
      pct: '34%',
      color: C.red,
      tasks: [
        'Khởi tạo kiến trúc tổng thể, thiết kế 13 bảng CSDL Prisma/SQLite và dữ liệu mẫu.',
        'Xây dựng hệ thống xác thực JWT + bcrypt, Multi-Workspace & phân quyền RBAC 3 cấp (Owner/Member/Viewer).',
        'Phát triển REST API cốt lõi (Workspaces, Projects, Issues, Kanban /move, Activity, Analytics) & tài liệu Swagger.',
        'Viết bộ 8 bài kiểm thử tích hợp API (Vitest + Supertest) và đảm bảo cô lập dữ liệu chéo.',
      ],
    },
    {
      name: 'Nguyễn Hoàng Nam',
      mssv: '20250169E',
      role: 'Frontend UI/UX · Tài liệu Docs & Cộng tác',
      pct: '33%',
      color: '0F766E',
      tasks: [
        'Xây dựng Design System nền tối, bảng điều khiển Tổng quan (Dashboard KPI) và quản lý Dự án.',
        'Phát triển phân hệ Tài liệu (Docs) kiểu Notion: cây trang cha–con, ảnh bìa, Emoji và liên kết 2 chiều Doc ↔ Issue.',
        'Tích hợp trình soạn thảo Block Editor (TipTap) hỗ trợ lệnh "/", checklist, callout, code block, bảng biểu & auto-save.',
        'Phát triển Comment thảo luận có gợi ý @mention và trang Hộp thư Inbox đếm thông báo chưa đọc.',
      ],
    },
    {
      name: 'Nguyễn Đình Thanh',
      mssv: '20250337E',
      role: 'Frontend Đa góc nhìn · Mobile APK & Triển khai',
      pct: '33%',
      color: C.blue,
      tasks: [
        'Xây dựng 5 góc nhìn kiểu Monday.com: List, Kanban Board (@dnd-kit cảm ứng), Table sửa trực tiếp, Calendar & Timeline Gantt.',
        'Phát triển thanh Saved Views lưu/khôi phục bộ lọc, Command Palette tìm kiếm toàn cục Ctrl+K và trang Cài đặt.',
        'Tối ưu Responsive Mobile (Bottom Navigation, Drawer) và đóng gói ứng dụng Android APK bằng Capacitor 6.',
        'Thiết lập máy chủ Online HTTPS cố định (Tailscale Funnel), gắn URL mặc định vào APK & kiểm thử thực tế.',
      ],
    },
  ];

  members.forEach((m, idx) => {
    const mx = 0.55 + idx * 4.18;
    const w = 3.92;
    addCard(s, mx, 1.42, w, 4.72, { fill: C.white, border: C.border, accentTop: m.color });

    // Top identity header
    s.addShape(pptx.ShapeType.roundRect, {
      x: mx + 0.18,
      y: 1.62,
      w: w - 0.36,
      h: 0.92,
      rectRadius: 0.08,
      fill: { color: C.lightBg },
      line: { color: C.border, width: 0.75 },
    });

    s.addText(m.name, {
      x: mx + 0.3,
      y: 1.68,
      w: 2.55,
      h: 0.32,
      fontFace: FONT,
      fontSize: 14,
      bold: true,
      color: C.ink,
    });
    s.addText(`MSSV: ${m.mssv}`, {
      x: mx + 0.3,
      y: 1.98,
      w: 2.55,
      h: 0.22,
      fontFace: 'Consolas',
      fontSize: 10,
      color: C.muted,
    });
    s.addText(m.role, {
      x: mx + 0.3,
      y: 2.22,
      w: 3.35,
      h: 0.26,
      fontFace: FONT,
      fontSize: 9.5,
      bold: true,
      color: m.color,
    });

    // Percentage badge
    s.addShape(pptx.ShapeType.roundRect, {
      x: mx + w - 0.96,
      y: 1.72,
      w: 0.68,
      h: 0.38,
      rectRadius: 0.12,
      fill: { color: m.color },
      line: { type: 'none' },
    });
    s.addText(m.pct, {
      x: mx + w - 0.96,
      y: 1.72,
      w: 0.68,
      h: 0.38,
      fontFace: FONT,
      fontSize: 12,
      bold: true,
      color: C.white,
      align: 'center',
      valign: 'middle',
    });

    // Task bullets
    const bulletRuns = m.tasks.map((t) => ({
      text: t,
      options: { bullet: { code: '25AA' }, breakLine: true, paraSpaceAfter: 6 },
    }));
    s.addText(bulletRuns, {
      x: mx + 0.2,
      y: 2.68,
      w: w - 0.4,
      h: 3.3,
      fontFace: FONT,
      fontSize: 10,
      color: C.ink,
      lineSpacingMultiple: 1.22,
      valign: 'top',
    });
  });

  // Bottom Balanced Contribution Bar + Shared teamwork note
  addCard(s, 0.55, 6.28, 12.28, 0.58, { fill: C.redSoft, border: C.redBorder });
  s.addText(
    '🤝  Phối hợp chung: Cả 3 thành viên cùng tham gia thiết kế kịch bản người dùng, kiểm thử chéo Web/Mobile (UAT), hoàn thiện báo cáo & slide bảo vệ.',
    {
      x: 0.78,
      y: 6.38,
      w: 11.8,
      h: 0.36,
      fontFace: FONT,
      fontSize: 10.5,
      bold: true,
      color: C.redDark,
      valign: 'middle',
    },
  );
}

// =========================================================================
// SLIDE 13 — KỊCH BẢN DEMO TRỰC TIẾP & LỜI CẢM ƠN
// =========================================================================
{
  const s = pptx.addSlide();
  s.background = { color: C.white };

  // Top crimson bar
  s.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 0,
    w: 13.333,
    h: 0.08,
    fill: { color: C.red },
    line: { type: 'none' },
  });

  // Left: Live Demo Script & Future Roadmap
  s.addText('06 · DEMO TRỰC TIẾP & HƯỚNG PHÁT TRIỂN', {
    x: 0.55,
    y: 0.35,
    w: 7.5,
    h: 0.25,
    fontFace: FONT,
    fontSize: 10,
    bold: true,
    color: C.red,
  });
  s.addText('Kịch bản Demo trực tiếp (5 phút)', {
    x: 0.55,
    y: 0.62,
    w: 7.5,
    h: 0.45,
    fontFace: FONT,
    fontSize: 23,
    bold: true,
    color: C.ink,
  });

  const demoSteps = [
    {
      n: '01',
      t: 'Dashboard Tổng quan & Phân quyền RBAC',
      d: 'Đăng nhập an@evolve.dev (Owner) đổi Workspace → đăng nhập nam@evolve.dev (Viewer) kiểm chứng chặn chỉnh sửa.',
    },
    {
      n: '02',
      t: '5 Góc nhìn Monday.com & Saved Views',
      d: 'Kéo thẻ trên Kanban Board, sửa trực tiếp tiêu đề & ngày trong Table, kéo đổi lịch trên Calendar & Timeline Gantt.',
    },
    {
      n: '03',
      t: 'Tài liệu Docs kiểu Notion & Liên kết Issue',
      d: 'Tạo trang con trong Docs, gõ "/" chèn Checklist + Bảng biểu và gắn link Issue ngay trong tài liệu.',
    },
    {
      n: '04',
      t: 'Đồng bộ Web ↔ Mobile Android APK qua 4G',
      d: 'Comment @Trần Thị Bình trên Web → mở app evolve-app.apk trên điện thoại thấy thông báo Inbox ngay tức thì.',
    },
  ];

  demoSteps.forEach((st, idx) => {
    const sy = 1.25 + idx * 1.08;
    addCard(s, 0.55, sy, 7.65, 0.94, { fill: C.lightBg, border: C.border, accentLeft: C.red });
    s.addShape(pptx.ShapeType.roundRect, {
      x: 0.74,
      y: sy + 0.24,
      w: 0.46,
      h: 0.46,
      rectRadius: 0.08,
      fill: { color: C.red },
      line: { type: 'none' },
    });
    s.addText(st.n, {
      x: 0.74,
      y: sy + 0.24,
      w: 0.46,
      h: 0.46,
      fontFace: FONT,
      fontSize: 12,
      bold: true,
      color: C.white,
      align: 'center',
      valign: 'middle',
    });
    s.addText(st.t, {
      x: 1.36,
      y: sy + 0.1,
      w: 6.65,
      h: 0.28,
      fontFace: FONT,
      fontSize: 11.5,
      bold: true,
      color: C.ink,
    });
    s.addText(st.d, {
      x: 1.36,
      y: sy + 0.4,
      w: 6.65,
      h: 0.46,
      fontFace: FONT,
      fontSize: 9.8,
      color: C.muted,
      lineSpacingMultiple: 1.15,
    });
  });

  // Future roadmap compact strip
  addCard(s, 0.55, 5.66, 7.65, 1.16, { fill: C.white, border: C.border, accentLeft: C.navySoft });
  s.addText('HƯỚNG PHÁT TRIỂN TIẾP THEO', {
    x: 0.76,
    y: 5.76,
    w: 7.2,
    h: 0.24,
    fontFace: FONT,
    fontSize: 9.5,
    bold: true,
    color: C.navySoft,
  });
  s.addText(
    '• Realtime WebSocket & đồng soạn thảo tài liệu nhiều người (CRDT / Yjs).\n• Quy tắc tự động hóa Automation ("Khi trạng thái → Done thì thông báo Owner") & Push Notification FCM trên Android.\n• Đóng gói Docker + CI/CD tự động hóa triển khai lên Cloud.',
    {
      x: 0.76,
      y: 6.02,
      w: 7.25,
      h: 0.74,
      fontFace: FONT,
      fontSize: 9.5,
      color: C.muted,
      lineSpacingMultiple: 1.22,
    },
  );

  // Right HUST Crimson Thank-You Panel
  s.addShape(pptx.ShapeType.rect, {
    x: 8.6,
    y: 0,
    w: 4.733,
    h: 7.5,
    fill: { color: C.red },
    line: { type: 'none' },
  });
  s.addShape(pptx.ShapeType.rect, {
    x: 8.52,
    y: 0,
    w: 0.08,
    h: 7.5,
    fill: { color: C.gold },
    line: { type: 'none' },
  });

  s.addShape(pptx.ShapeType.roundRect, {
    x: 10.22,
    y: 0.75,
    w: 1.48,
    h: 2.12,
    rectRadius: 0.14,
    fill: { color: C.white },
    line: { color: C.gold, width: 1.5 },
  });
  s.addImage({
    path: LOGO,
    x: 10.35,
    y: 0.87,
    w: 1.22,
    h: 1.83,
  });

  s.addText('TRÂN TRỌNG\nCẢM ƠN!', {
    x: 8.85,
    y: 3.15,
    w: 4.25,
    h: 1.15,
    fontFace: FONT,
    fontSize: 30,
    bold: true,
    color: C.white,
    align: 'center',
    lineSpacingMultiple: 1.15,
  });

  s.addShape(pptx.ShapeType.line, {
    x: 9.9,
    y: 4.42,
    w: 2.15,
    h: 0,
    line: { color: C.gold, width: 1.5 },
  });

  s.addText('Kính mong nhận được ý kiến nhận xét\nvà câu hỏi từ các Thầy!', {
    x: 8.85,
    y: 4.6,
    w: 4.25,
    h: 0.65,
    fontFace: FONT,
    fontSize: 12,
    color: 'FDE2E6',
    align: 'center',
    lineSpacingMultiple: 1.3,
  });

  s.addShape(pptx.ShapeType.roundRect, {
    x: 8.95,
    y: 5.42,
    w: 4.05,
    h: 1.65,
    rectRadius: 0.12,
    fill: { color: C.redDark },
    line: { color: 'D9596A', width: 0.75 },
  });
  s.addText(
    'NHÓM THỰC HIỆN — ET4711\n• Phạm Chí Dũng (20250922E)\n• Nguyễn Hoàng Nam (20250169E)\n• Nguyễn Đình Thanh (20250337E)\n\nhttps://desktop-99g4oqt.tail958814.ts.net',
    {
      x: 9.12,
      y: 5.52,
      w: 3.72,
      h: 1.48,
      fontFace: FONT,
      fontSize: 10,
      color: C.white,
      lineSpacingMultiple: 1.28,
    },
  );
}

await pptx.writeFile({ fileName: OUT_FILE });
console.log(`Generated HUST presentation: ${OUT_FILE}`);
