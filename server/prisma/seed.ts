import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();

function addDays(base: Date, days: number): Date {
  const d = new Date(base);
  d.setHours(9, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return d;
}

function docJson(blocks: Record<string, unknown>[]): string {
  return JSON.stringify({ type: 'doc', content: blocks });
}

function p(text: string) {
  return { type: 'paragraph', content: text ? [{ type: 'text', text }] : [] };
}

function h(level: number, text: string) {
  return { type: 'heading', attrs: { level }, content: [{ type: 'text', text }] };
}

function taskList(items: { text: string; checked: boolean }[]) {
  return {
    type: 'taskList',
    content: items.map((item) => ({
      type: 'taskItem',
      attrs: { checked: item.checked },
      content: [p(item.text)],
    })),
  };
}

function bulletList(items: string[]) {
  return {
    type: 'bulletList',
    content: items.map((text) => ({
      type: 'listItem',
      content: [p(text)],
    })),
  };
}

function blockquote(text: string) {
  return { type: 'blockquote', content: [p(text)] };
}

function codeBlock(code: string, language = 'bash') {
  return {
    type: 'codeBlock',
    attrs: { language },
    content: [{ type: 'text', text: code }],
  };
}

function tableBlock(headers: string[], rows: string[][]) {
  return {
    type: 'table',
    content: [
      {
        type: 'tableRow',
        content: headers.map((text) => ({
          type: 'tableHeader',
          content: [p(text)],
        })),
      },
      ...rows.map((row) => ({
        type: 'tableRow',
        content: row.map((text) => ({
          type: 'tableCell',
          content: [p(text)],
        })),
      })),
    ],
  };
}

async function main() {
  console.log('Clearing existing database...');
  await prisma.activity.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.docIssueLink.deleteMany();
  await prisma.docPage.deleteMany();
  await prisma.savedView.deleteMany();
  await prisma.issueLabel.deleteMany();
  await prisma.issue.deleteMany();
  await prisma.label.deleteMany();
  await prisma.project.deleteMany();
  await prisma.workspaceMember.deleteMany();
  await prisma.workspace.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await hash('password123', 10);

  const [an, binh, chi, nam] = await Promise.all([
    prisma.user.create({
      data: { name: 'Nguyễn Văn An', email: 'an@evolve.dev', passwordHash, avatarColor: '#E8B07C' },
    }),
    prisma.user.create({
      data: { name: 'Trần Thị Bình', email: 'binh@evolve.dev', passwordHash, avatarColor: '#7CC6E8' },
    }),
    prisma.user.create({
      data: { name: 'Lê Minh Chi', email: 'chi@evolve.dev', passwordHash, avatarColor: '#9CE8A6' },
    }),
    prisma.user.create({
      data: { name: 'Nguyễn Hoàng Nam', email: 'nam@evolve.dev', passwordHash, avatarColor: '#D6A4E8' },
    }),
  ]);

  const teamWs = await prisma.workspace.create({
    data: {
      name: 'Nhóm Đồ Án Evolve',
      slug: 'evolve-team',
      icon: '⚡',
      description: 'Không gian làm việc chung cho đồ án Web + Mobile APK kết hợp Linear, Notion & Monday.',
      members: {
        create: [
          { userId: an.id, role: 'OWNER' },
          { userId: binh.id, role: 'MEMBER' },
          { userId: chi.id, role: 'MEMBER' },
          { userId: nam.id, role: 'VIEWER' },
        ],
      },
    },
  });

  const personalWs = await prisma.workspace.create({
    data: {
      name: 'Không gian cá nhân',
      slug: 'personal-an',
      icon: '🌙',
      description: 'Ghi chú học tập và việc cá nhân tách biệt hoàn toàn với nhóm.',
      members: {
        create: [{ userId: an.id, role: 'OWNER' }],
      },
    },
  });

  const labelDefs = [
    { key: 'bug', name: 'Bug', color: '#E5484D' },
    { key: 'feature', name: 'Feature', color: '#E8B07C' },
    { key: 'uiux', name: 'UI/UX', color: '#D5EFF4' },
    { key: 'backend', name: 'Backend', color: '#6366F1' },
    { key: 'mobile', name: 'Mobile APK', color: '#34D399' },
    { key: 'docs', name: 'Docs', color: '#F2E3BC' },
  ] as const;

  const teamLabels: Record<string, string> = {};
  for (const l of labelDefs) {
    const created = await prisma.label.create({
      data: { workspaceId: teamWs.id, name: l.name, color: l.color },
    });
    teamLabels[l.key] = created.id;
  }

  const personalLabel = await prisma.label.create({
    data: { workspaceId: personalWs.id, name: 'Cá nhân', color: '#E8B07C' },
  });

  const [projEvo, projMob, projDoc, projPer] = await Promise.all([
    prisma.project.create({
      data: {
        workspaceId: teamWs.id,
        key: 'EVO',
        name: 'Evolve Platform',
        description: 'Nền tảng Web + REST API quản lý công việc đa góc nhìn và tài liệu kiểu Notion.',
        icon: '🚀',
        color: '#E8B07C',
      },
    }),
    prisma.project.create({
      data: {
        workspaceId: teamWs.id,
        key: 'MOB',
        name: 'Evolve Mobile APK',
        description: 'Ứng dụng Android đóng gói Capacitor đồng bộ 100% tính năng, tối ưu cảm ứng.',
        icon: '📱',
        color: '#7CC6E8',
      },
    }),
    prisma.project.create({
      data: {
        workspaceId: teamWs.id,
        key: 'DOC',
        name: 'Báo cáo & Bảo vệ',
        description: 'Slide thuyết trình, tài liệu kiến trúc và kịch bản kiểm thử trước hội đồng.',
        icon: '📚',
        color: '#9CE8A6',
      },
    }),
    prisma.project.create({
      data: {
        workspaceId: personalWs.id,
        key: 'PER',
        name: 'Kế hoạch học kỳ',
        description: 'Theo dõi bài tập lớn và lịch ôn thi cá nhân.',
        icon: '🎯',
        color: '#F2E3BC',
      },
    }),
  ]);

  const today = new Date();

  const teamIssuesData = [
    {
      project: projEvo,
      title: 'Phân quyền Workspace (Owner / Member / Viewer) & lịch sử hoạt động',
      status: 'DONE',
      priority: 'URGENT',
      assigneeId: an.id,
      creatorId: an.id,
      startOffset: -6,
      dueOffset: -1,
      labels: ['backend', 'feature'],
      description: docJson([
        h(2, 'Mục tiêu'),
        p('Cho phép nhiều thành viên làm việc chung trong 1 Workspace, phân tách dữ liệu rõ ràng giữa các Workspace.'),
        taskList([
          { text: 'Tạo model Workspace, WorkspaceMember, Activity', checked: true },
          { text: 'Guard kiểm tra vai trò OWNER / MEMBER / VIEWER', checked: true },
          { text: 'Ghi log Activity tự động khi sửa issue hoặc bình luận', checked: true },
        ]),
      ]),
    },
    {
      project: projEvo,
      title: 'Xây dựng hệ thống Tài liệu (Docs) phân cấp dạng block kiểu Notion',
      status: 'IN_PROGRESS',
      priority: 'URGENT',
      assigneeId: chi.id,
      creatorId: an.id,
      startOffset: -3,
      dueOffset: 2,
      labels: ['feature', 'docs', 'uiux'],
      description: docJson([
        h(2, 'Yêu cầu từ thầy'),
        blockquote('Dự án cần bổ sung khu vực Tài liệu như Notion, có cấu trúc trang cha - con và liên kết được tới công việc.'),
        taskList([
          { text: 'Cây trang cha - con trong sidebar', checked: true },
          { text: 'Block editor TipTap hỗ trợ lệnh gạch chéo (/)', checked: true },
          { text: 'Checklist tương tác, bảng biểu, code block và gắn link Issue', checked: false },
        ]),
      ]),
    },
    {
      project: projEvo,
      title: 'Comment thảo luận có gợi ý @mention & Hộp thư Inbox thông báo',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      assigneeId: binh.id,
      creatorId: an.id,
      startOffset: -2,
      dueOffset: 3,
      labels: ['backend', 'feature'],
      description: docJson([
        p('Mỗi Issue và trang Tài liệu đều có luồng bình luận thảo luận trực tiếp. Khi gõ @ sẽ bật danh sách thành viên trong Workspace.'),
        bulletList([
          'Tự động tạo Notification khi có @mention hoặc được giao việc',
          'Hiển thị badge số thông báo chưa đọc trên thanh điều hướng',
          'Bấm vào thông báo nhảy thẳng tới đúng công việc hoặc tài liệu',
        ]),
      ]),
    },
    {
      project: projEvo,
      title: 'Góc nhìn Table (Monday.com): sửa trực tiếp trong ô & sắp xếp cột',
      status: 'DONE',
      priority: 'HIGH',
      assigneeId: chi.id,
      creatorId: an.id,
      startOffset: -5,
      dueOffset: 0,
      labels: ['uiux', 'feature'],
      description: docJson([
        p('Bảng dữ liệu dạng spreadsheet cho phép đổi tiêu đề, trạng thái, độ ưu tiên, người làm và ngày hạn ngay trên từng dòng không cần mở popup.'),
      ]),
    },
    {
      project: projEvo,
      title: 'Góc nhìn Calendar: hiển thị hạn công việc & kéo thả đổi ngày',
      status: 'TODO',
      priority: 'HIGH',
      assigneeId: chi.id,
      creatorId: binh.id,
      startOffset: 0,
      dueOffset: 4,
      labels: ['uiux', 'feature'],
      description: docJson([
        p('Lịch tháng trực quan theo dueDate. Hỗ trợ kéo sự kiện sang ngày khác hoặc đổi ngày nhanh trên điện thoại.'),
      ]),
    },
    {
      project: projEvo,
      title: 'Góc nhìn Timeline (Gantt): kéo thanh thời gian từ startDate đến dueDate',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      assigneeId: an.id,
      creatorId: an.id,
      startOffset: -1,
      dueOffset: 5,
      labels: ['uiux', 'feature'],
      description: docJson([
        p('Hiển thị thanh ngang tiến độ theo trục thời gian giống Monday.com, cho phép dịch chuyển lịch hoặc kéo dài hạn hoàn thành.'),
      ]),
    },
    {
      project: projEvo,
      title: 'Saved Views: lưu, tải lại và quản lý bộ lọc góc nhìn ưa thích',
      status: 'TODO',
      priority: 'MEDIUM',
      assigneeId: binh.id,
      creatorId: an.id,
      startOffset: 1,
      dueOffset: 6,
      labels: ['backend', 'feature'],
      description: docJson([
        p('Lưu nhanh tổ hợp góc nhìn (List/Board/Table/Calendar/Timeline) + bộ lọc + kiểu sắp xếp thành một preset dùng lại một chạm.'),
      ]),
    },
    {
      project: projEvo,
      title: 'Tối ưu Command Palette Ctrl+K tìm xuyên suốt Issue, Docs và Project',
      status: 'DONE',
      priority: 'MEDIUM',
      assigneeId: an.id,
      creatorId: chi.id,
      startOffset: -4,
      dueOffset: -1,
      labels: ['uiux'],
      description: docJson([p('Hỗ trợ tìm kiếm toàn cục cực nhanh bằng phím tắt Ctrl+K hoặc nút tìm kiếm trên mobile.')]),
    },
    {
      project: projEvo,
      title: 'Kiểm tra rò rỉ dữ liệu chéo giữa 2 Workspace khác nhau',
      status: 'TODO',
      priority: 'URGENT',
      assigneeId: binh.id,
      creatorId: an.id,
      startOffset: 2,
      dueOffset: 7,
      labels: ['bug', 'backend'],
      description: docJson([p('Đảm bảo thành viên của Workspace A không bao giờ đọc/sửa được Issue, Doc hay Comment của Workspace B.')]),
    },
    {
      project: projEvo,
      title: 'Bổ sung Swagger API documentation đầy đủ tại /api/docs',
      status: 'BACKLOG',
      priority: 'LOW',
      assigneeId: binh.id,
      creatorId: binh.id,
      startOffset: 5,
      dueOffset: 10,
      labels: ['docs', 'backend'],
      description: docJson([p('Tài liệu OpenAPI 3.0 tự động cho toàn bộ endpoint REST API phục vụ kiểm thử và báo cáo.')]),
    },
    {
      project: projMob,
      title: 'Đóng gói Capacitor Android & sinh file APK cài đặt độc lập',
      status: 'IN_PROGRESS',
      priority: 'URGENT',
      assigneeId: an.id,
      creatorId: an.id,
      startOffset: -1,
      dueOffset: 3,
      labels: ['mobile', 'feature'],
      description: docJson([
        h(2, 'Checklist đóng gói APK'),
        taskList([
          { text: 'Cấu hình capacitor.config.ts và android/network_security_config.xml', checked: true },
          { text: 'Xử lý nút Back vật lý Android & safe-area thanh trạng thái', checked: true },
          { text: 'Cài đặt mục đổi Server URL ngay trên màn hình đăng nhập', checked: true },
          { text: 'Build APK bằng Gradle và kiểm thử cài thực tế', checked: false },
        ]),
      ]),
    },
    {
      project: projMob,
      title: 'Thanh điều hướng đáy (Bottom Navigation) & Drawer cho màn hình nhỏ',
      status: 'DONE',
      priority: 'HIGH',
      assigneeId: chi.id,
      creatorId: an.id,
      startOffset: -4,
      dueOffset: -1,
      labels: ['mobile', 'uiux'],
      description: docJson([p('Chuyển nhanh giữa Tổng quan, Công việc, Tài liệu, Inbox và Cài đặt bằng một ngón tay trên điện thoại.')]),
    },
    {
      project: projMob,
      title: 'Kéo thả Kanban Board hỗ trợ cảm ứng (TouchSensor) trên Android',
      status: 'TODO',
      priority: 'HIGH',
      assigneeId: chi.id,
      creatorId: an.id,
      startOffset: 0,
      dueOffset: 4,
      labels: ['mobile', 'uiux'],
      description: docJson([p('Thay thế HTML5 DnD cũ bằng @dnd-kit hỗ trợ nhấn giữ để kéo thả mượt mà trên màn hình cảm ứng.')]),
    },
    {
      project: projMob,
      title: 'Sửa lỗi bàn phím ảo che mất ô nhập bình luận trên điện thoại',
      status: 'TODO',
      priority: 'MEDIUM',
      assigneeId: binh.id,
      creatorId: chi.id,
      startOffset: 2,
      dueOffset: 6,
      labels: ['bug', 'mobile'],
      description: docJson([p('Đảm bảo khung nhập bình luận luôn tự cuộn lên trên bàn phím Android khi gõ.')]),
    },
    {
      project: projMob,
      title: 'Thiết kế biểu tượng ứng dụng (Adaptive Icon) & Splash Screen tối',
      status: 'DONE',
      priority: 'LOW',
      assigneeId: chi.id,
      creatorId: chi.id,
      startOffset: -5,
      dueOffset: -2,
      labels: ['mobile', 'uiux'],
      description: docJson([p('Đồng bộ bảng màu thương hiệu Navy #101522 và Copper #E8B07C.')]),
    },
    {
      project: projDoc,
      title: 'Viết chương Kiến trúc hệ thống & Sơ đồ ERD cơ sở dữ liệu',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      assigneeId: binh.id,
      creatorId: an.id,
      startOffset: 0,
      dueOffset: 5,
      labels: ['docs'],
      description: docJson([p('Trình bày rõ 12 bảng dữ liệu Prisma và luồng đồng bộ Web ↔ API ↔ Android APK.')]),
    },
    {
      project: projDoc,
      title: 'Chuẩn bị kịch bản Demo trực tiếp Web + Mobile APK trước thầy',
      status: 'TODO',
      priority: 'HIGH',
      assigneeId: an.id,
      creatorId: an.id,
      startOffset: 3,
      dueOffset: 8,
      labels: ['docs'],
      description: docJson([
        p('Kịch bản demo 5 phút thể hiện trọn vẹn các nâng cấp theo góp ý của thầy.'),
        bulletList([
          '1. Đăng nhập tài khoản An (Owner) & Nam (Viewer) chứng minh phân quyền',
          '2. Chuyển 5 góc nhìn List → Board → Table → Calendar → Timeline + Saved Views',
          '3. Mở Tài liệu Notion soạn block + checklist + gắn link Issue',
          '4. Bình luận @mention trên Web → mở app Android APK thấy thông báo Inbox ngay lập tức',
        ]),
      ]),
    },
    {
      project: projDoc,
      title: 'Quay video backup phòng trường hợp mạng phòng bảo vệ yếu',
      status: 'BACKLOG',
      priority: 'MEDIUM',
      assigneeId: chi.id,
      creatorId: an.id,
      startOffset: 6,
      dueOffset: 11,
      labels: ['docs'],
      description: docJson([p('Ghi hình full luồng Web và thao tác thực tế trên điện thoại cài APK.')]),
    },
    {
      project: projDoc,
      title: 'Tích hợp xuất file PDF cho báo cáo sprint (để bản sau)',
      status: 'CANCELED',
      priority: 'LOW',
      assigneeId: null,
      creatorId: binh.id,
      startOffset: 7,
      dueOffset: 12,
      labels: ['docs'],
      description: docJson([p('Tạm hoãn để ưu tiên hoàn thiện 5 góc nhìn Monday và Notion Docs.')]),
    },
  ];

  const counters = new Map<string, number>();
  const rankCounters = new Map<string, number>();
  const createdIssues: { id: string; identifier: string; title: string; projectId: string }[] = [];

  for (const item of teamIssuesData) {
    const nextNum = (counters.get(item.project.id) ?? 0) + 1;
    counters.set(item.project.id, nextNum);

    const rankKey = `${item.project.id}:${item.status}`;
    const rIdx = (rankCounters.get(rankKey) ?? 0) + 1;
    rankCounters.set(rankKey, rIdx);
    const rank = `m${String(rIdx * 1000).padStart(6, '0')}`;

    const created = await prisma.issue.create({
      data: {
        projectId: item.project.id,
        number: nextNum,
        identifier: `${item.project.key}-${nextNum}`,
        title: item.title,
        description: item.description,
        status: item.status,
        priority: item.priority,
        rank,
        startDate: addDays(today, item.startOffset),
        dueDate: addDays(today, item.dueOffset),
        assigneeId: item.assigneeId,
        creatorId: item.creatorId,
        labels: {
          create: item.labels.map((k) => ({ labelId: teamLabels[k] })),
        },
      },
    });
    createdIssues.push(created);
  }

  for (const [projectId, count] of counters.entries()) {
    await prisma.project.update({ where: { id: projectId }, data: { issueCounter: count } });
  }

  // Personal workspace issues
  const perIssues = [
    { title: 'Ôn tập chương Thiết kế Kiến trúc Phần mềm', status: 'IN_PROGRESS', priority: 'HIGH', startOffset: -1, dueOffset: 2 },
    { title: 'Nộp báo cáo tiến độ tuần cuối', status: 'TODO', priority: 'URGENT', startOffset: 0, dueOffset: 4 },
    { title: 'Sao lưu mã nguồn và file APK lên Drive', status: 'BACKLOG', priority: 'MEDIUM', startOffset: 2, dueOffset: 6 },
  ];
  for (let i = 0; i < perIssues.length; i++) {
    const it = perIssues[i];
    await prisma.issue.create({
      data: {
        projectId: projPer.id,
        number: i + 1,
        identifier: `PER-${i + 1}`,
        title: it.title,
        description: docJson([p('Công việc riêng nằm trong không gian cá nhân, tách biệt với nhóm đồ án.')]),
        status: it.status,
        priority: it.priority,
        rank: `m${String((i + 1) * 1000).padStart(6, '0')}`,
        startDate: addDays(today, it.startOffset),
        dueDate: addDays(today, it.dueOffset),
        assigneeId: an.id,
        creatorId: an.id,
        labels: { create: [{ labelId: personalLabel.id }] },
      },
    });
  }
  await prisma.project.update({ where: { id: projPer.id }, data: { issueCounter: perIssues.length } });

  // Hierarchical Notion-style Docs
  const docHandbook = await prisma.docPage.create({
    data: {
      workspaceId: teamWs.id,
      projectId: projEvo.id,
      authorId: an.id,
      title: 'Sổ tay dự án Evolve',
      icon: '📘',
      coverColor: 'linear-gradient(120deg, #1d2d44, #3e6c76)',
      position: 0,
      content: docJson([
        h(1, 'Chào mừng đến với Evolve Workspace'),
        blockquote('Evolve kết hợp tốc độ quản lý task của Linear, đa góc nhìn trực quan của Monday.com và không gian tài liệu linh hoạt của Notion — chạy đồng bộ trên Web & Android APK.'),
        h(2, '4 Trụ cột nâng cấp theo góp ý của thầy'),
        bulletList([
          'Workspace nhiều thành viên, phân quyền Owner / Member / Viewer và lịch sử hoạt động (Activity).',
          'Tài liệu (Docs) phân cấp cha - con, trình soạn thảo dạng block có lệnh gạch chéo (/), checklist, bảng biểu và liên kết trực tiếp tới Issue.',
          'Comment thảo luận kèm @mention thông minh và Hộp thư Inbox báo tin nhắn chưa đọc.',
          '5 góc nhìn Monday.com: List, Kanban Board kéo thả cảm ứng, Table sửa trực tiếp, Calendar, Timeline Gantt và Saved Views.',
        ]),
        h(2, 'Tài khoản demo nhanh'),
        tableBlock(
          ['Thành viên', 'Email', 'Mật khẩu', 'Vai trò'],
          [
            ['Nguyễn Văn An', 'an@evolve.dev', 'password123', 'OWNER'],
            ['Trần Thị Bình', 'binh@evolve.dev', 'password123', 'MEMBER'],
            ['Lê Minh Chi', 'chi@evolve.dev', 'password123', 'MEMBER'],
            ['Nguyễn Hoàng Nam', 'nam@evolve.dev', 'password123', 'VIEWER (chỉ xem)'],
          ]
        ),
      ]),
    },
  });

  const docArch = await prisma.docPage.create({
    data: {
      workspaceId: teamWs.id,
      projectId: projEvo.id,
      parentId: docHandbook.id,
      authorId: binh.id,
      title: 'Kiến trúc hệ thống & API',
      icon: '🏗️',
      coverColor: 'linear-gradient(120deg, #1f2438, #4b3d5c)',
      position: 1,
      content: docJson([
        h(1, 'Kiến trúc tổng thể'),
        p('Hệ thống được tinh gọn để dễ triển khai, không cần Docker phức tạp nhưng vẫn đầy đủ chuẩn REST API + SQLite/Prisma + React + Capacitor APK.'),
        codeBlock(
          'Web (Vite + React 19 + Tailwind v4)  ──┐\n                                        ├──► Express REST API + Prisma DB\nAndroid APK (Capacitor WebView)      ──┘',
          'text'
        ),
        h(2, 'Danh sách nhóm endpoint chính'),
        bulletList([
          'POST /api/auth/login, /register, GET /api/auth/me',
          'GET/POST /api/workspaces, /members, /analytics, /activity',
          'GET/POST/PATCH/DELETE /api/projects, /api/issues, PATCH /api/issues/:id/move',
          'GET/POST/PATCH/DELETE /api/docs (cây phân cấp + gắn link issue)',
          'GET/POST/PATCH/DELETE /api/comments + tự động sinh /api/notifications',
          'GET/POST/PATCH/DELETE /api/views (Saved Views)',
        ]),
      ]),
    },
  });

  const docDemoScript = await prisma.docPage.create({
    data: {
      workspaceId: teamWs.id,
      projectId: projDoc.id,
      parentId: docHandbook.id,
      authorId: an.id,
      title: 'Kịch bản Demo bảo vệ đồ án',
      icon: '🎬',
      coverColor: 'linear-gradient(120deg, #2b2118, #704926)',
      position: 2,
      content: docJson([
        h(1, 'Checklist trình diễn 5 phút'),
        taskList([
          { text: 'Mở trang Tổng quan Workspace xem biểu đồ tiến độ và hoạt động gần đây', checked: true },
          { text: 'Chuyển qua lại 5 góc nhìn List / Board / Table / Calendar / Timeline', checked: true },
          { text: 'Sửa trực tiếp một dòng trong Table và kéo thả thẻ trên Board', checked: false },
          { text: 'Tạo trang Tài liệu con mới trong Docs, gõ / để thêm checklist & bảng', checked: false },
          { text: 'Comment @Trần Thị Bình trong EVO-2 → kiểm tra thông báo nổ trên Inbox & Android APK', checked: false },
        ]),
      ]),
    },
  });

  const docMeetings = await prisma.docPage.create({
    data: {
      workspaceId: teamWs.id,
      projectId: projDoc.id,
      authorId: chi.id,
      title: 'Biên bản họp nhóm',
      icon: '🗓️',
      coverColor: 'linear-gradient(120deg, #16292f, #274c54)',
      position: 1,
      content: docJson([
        h(1, 'Lưu trữ biên bản họp hàng tuần'),
        p('Mỗi buổi họp tạo một trang con ở đây để theo dõi quyết định và đầu việc được giao.'),
      ]),
    },
  });

  await prisma.docPage.create({
    data: {
      workspaceId: teamWs.id,
      projectId: projDoc.id,
      parentId: docMeetings.id,
      authorId: chi.id,
      title: 'Họp tuần 6 — Tiếp thu góp ý của thầy',
      icon: '📝',
      position: 0,
      content: docJson([
        h(2, 'Góp ý từ buổi review'),
        blockquote('Thầy nhận xét bản MVP cũ còn đơn giản, cần thêm Comment thảo luận, Tài liệu và tham khảo trải nghiệm Notion & Monday.'),
        h(2, 'Phân công thực hiện'),
        bulletList([
          'An: Kiến trúc mới, Workspace RBAC, Timeline Gantt và đóng gói Android APK.',
          'Bình: Backend REST API, @mention, Inbox thông báo và kiểm thử bảo mật.',
          'Chi: Notion Docs block editor, Table inline, Calendar và giao diện mobile responsive.',
        ]),
      ]),
    },
  });

  const docMobileGuide = await prisma.docPage.create({
    data: {
      workspaceId: teamWs.id,
      projectId: projMob.id,
      authorId: an.id,
      title: 'Hướng dẫn cài đặt & kết nối Mobile APK',
      icon: '📱',
      coverColor: 'linear-gradient(120deg, #122922, #1f5c4a)',
      position: 2,
      content: docJson([
        h(1, 'Kết nối Android APK với máy chủ'),
        p('File evolve-app.apk hoạt động trên mọi máy Android 8 trở lên. Để đồng bộ dữ liệu trực tiếp với bản Web:'),
        bulletList([
          'Đảm bảo máy tính và điện thoại cùng mạng Wi-Fi (hoặc dùng link server đã deploy).',
          'Mở app Evolve → bấm biểu tượng bánh răng "Cấu hình Server" ở màn hình đăng nhập.',
          'Nhập địa chỉ API, ví dụ http://192.168.1.176:4000 → bấm Kiểm tra kết nối → Lưu.',
          'Đăng nhập bằng an@evolve.dev / password123 và trải nghiệm đồng bộ tức thì!',
        ]),
      ]),
    },
  });

  await prisma.docPage.create({
    data: {
      workspaceId: personalWs.id,
      projectId: projPer.id,
      authorId: an.id,
      title: 'Ghi chú ôn thi cuối kỳ',
      icon: '✨',
      content: docJson([
        h(1, 'Danh sách môn cần ôn'),
        taskList([
          { text: 'Phát triển ứng dụng Web & Di động', checked: true },
          { text: 'Kiến trúc phần mềm hướng dịch vụ', checked: false },
        ]),
      ]),
    },
  });

  // Link Docs to Issues
  if (createdIssues.length >= 11) {
    await prisma.docIssueLink.createMany({
      data: [
        { docId: docHandbook.id, issueId: createdIssues[0].id },
        { docId: docHandbook.id, issueId: createdIssues[1].id },
        { docId: docArch.id, issueId: createdIssues[2].id },
        { docId: docMobileGuide.id, issueId: createdIssues[10].id },
        { docId: docDemoScript.id, issueId: createdIssues[16].id },
      ],
    });
  }

  // Comments with @mentions on issues and docs
  const issue2 = createdIssues[1];
  const issue3 = createdIssues[2];
  const issue11 = createdIssues[10];

  await prisma.comment.createMany({
    data: [
      {
        issueId: issue2.id,
        authorId: an.id,
        body: '@Lê Minh Chi nhớ thêm lệnh gõ "/" để chèn Checklist và Bảng biểu giống Notion nhé!',
        mentions: JSON.stringify([chi.id]),
      },
      {
        issueId: issue2.id,
        authorId: chi.id,
        body: 'Ok @Nguyễn Văn An, mình đã tích hợp TipTap + Slash menu + liên kết ngược sang Issue rồi, đang hoàn thiện phần mobile toolbar.',
        mentions: JSON.stringify([an.id]),
      },
      {
        issueId: issue3.id,
        authorId: binh.id,
        body: '@Nguyễn Văn An phần API @mention đã tự động đẩy thông báo vào Inbox và tránh gửi trùng cho người tự bình luận.',
        mentions: JSON.stringify([an.id]),
      },
      {
        issueId: issue11.id,
        authorId: an.id,
        body: '@Trần Thị Bình @Lê Minh Chi tối nay mình build xong file APK rồi gửi vào nhóm test trên máy Android thật nhé.',
        mentions: JSON.stringify([binh.id, chi.id]),
      },
      {
        docId: docHandbook.id,
        authorId: nam.id,
        body: 'Tài liệu trình bày rõ ràng hơn hẳn bản trước rồi. @Nguyễn Văn An bổ sung thêm phần demo Timeline Gantt khi bảo vệ nhé!',
        mentions: JSON.stringify([an.id]),
      },
    ],
  });

  // Notifications for Inbox
  await prisma.notification.createMany({
    data: [
      {
        workspaceId: teamWs.id,
        recipientId: an.id,
        actorId: chi.id,
        type: 'MENTION',
        title: 'Lê Minh Chi đã nhắc tới bạn trong EVO-2',
        body: 'Ok @Nguyễn Văn An, mình đã tích hợp TipTap + Slash menu + liên kết ngược sang Issue rồi...',
        entityType: 'issue',
        entityId: issue2.id,
      },
      {
        workspaceId: teamWs.id,
        recipientId: an.id,
        actorId: binh.id,
        type: 'MENTION',
        title: 'Trần Thị Bình đã nhắc tới bạn trong EVO-3',
        body: '@Nguyễn Văn An phần API @mention đã tự động đẩy thông báo vào Inbox...',
        entityType: 'issue',
        entityId: issue3.id,
      },
      {
        workspaceId: teamWs.id,
        recipientId: an.id,
        actorId: nam.id,
        type: 'MENTION',
        title: 'Nguyễn Hoàng Nam đã bình luận trong "Sổ tay dự án Evolve"',
        body: 'Tài liệu trình bày rõ ràng hơn hẳn bản trước rồi. @Nguyễn Văn An bổ sung thêm phần demo Timeline Gantt...',
        entityType: 'doc',
        entityId: docHandbook.id,
      },
      {
        workspaceId: teamWs.id,
        recipientId: an.id,
        actorId: binh.id,
        type: 'ASSIGNED',
        title: 'Trần Thị Bình đã giao cho bạn MOB-1',
        body: 'Đóng gói Capacitor Android & sinh file APK cài đặt độc lập',
        entityType: 'issue',
        entityId: issue11.id,
        readAt: addDays(today, -1),
      },
      {
        workspaceId: teamWs.id,
        recipientId: chi.id,
        actorId: an.id,
        type: 'MENTION',
        title: 'Nguyễn Văn An đã nhắc tới bạn trong EVO-2',
        body: '@Lê Minh Chi nhớ thêm lệnh gõ "/" để chèn Checklist và Bảng biểu giống Notion nhé!',
        entityType: 'issue',
        entityId: issue2.id,
      },
      {
        workspaceId: teamWs.id,
        recipientId: binh.id,
        actorId: an.id,
        type: 'MENTION',
        title: 'Nguyễn Văn An đã nhắc tới bạn trong MOB-1',
        body: '@Trần Thị Bình @Lê Minh Chi tối nay mình build xong file APK rồi gửi vào nhóm test...',
        entityType: 'issue',
        entityId: issue11.id,
      },
    ],
  });

  // Saved Views (Monday style)
  await prisma.savedView.createMany({
    data: [
      {
        workspaceId: teamWs.id,
        creatorId: an.id,
        name: 'Sprint Board đang chạy',
        type: 'board',
        config: JSON.stringify({ statuses: ['TODO', 'IN_PROGRESS', 'DONE'], priorities: [] }),
      },
      {
        workspaceId: teamWs.id,
        creatorId: chi.id,
        name: 'Bảng Monday (Sửa nhanh)',
        type: 'table',
        config: JSON.stringify({ statuses: [], priorities: [], sortBy: 'dueDate', sortDir: 'asc' }),
      },
      {
        workspaceId: teamWs.id,
        creatorId: an.id,
        name: 'Lịch hạn tháng này',
        type: 'calendar',
        config: JSON.stringify({ statuses: [], priorities: [] }),
      },
      {
        workspaceId: teamWs.id,
        creatorId: an.id,
        name: 'Lộ trình Gantt 2 tuần',
        type: 'timeline',
        config: JSON.stringify({ statuses: [], priorities: [] }),
      },
      {
        workspaceId: teamWs.id,
        creatorId: binh.id,
        name: 'Việc khẩn cấp & ưu tiên cao',
        type: 'list',
        config: JSON.stringify({ statuses: ['TODO', 'IN_PROGRESS', 'BACKLOG'], priorities: ['URGENT', 'HIGH'] }),
      },
    ],
  });

  // Activity Log
  await prisma.activity.createMany({
    data: [
      {
        workspaceId: teamWs.id,
        actorId: an.id,
        entityType: 'workspace',
        entityId: teamWs.id,
        action: 'invited',
        payload: JSON.stringify({ memberName: 'Nguyễn Hoàng Nam', role: 'VIEWER' }),
      },
      {
        workspaceId: teamWs.id,
        actorId: an.id,
        entityType: 'issue',
        entityId: createdIssues[0].id,
        action: 'moved',
        payload: JSON.stringify({ identifier: createdIssues[0].identifier, title: createdIssues[0].title, from: 'IN_PROGRESS', to: 'DONE' }),
      },
      {
        workspaceId: teamWs.id,
        actorId: chi.id,
        entityType: 'doc',
        entityId: docHandbook.id,
        action: 'updated',
        payload: JSON.stringify({ title: docHandbook.title }),
      },
      {
        workspaceId: teamWs.id,
        actorId: chi.id,
        entityType: 'issue',
        entityId: issue2.id,
        action: 'commented',
        payload: JSON.stringify({ identifier: issue2.identifier, title: issue2.title }),
      },
      {
        workspaceId: teamWs.id,
        actorId: binh.id,
        entityType: 'issue',
        entityId: issue3.id,
        action: 'updated',
        payload: JSON.stringify({ identifier: issue3.identifier, field: 'status', from: 'TODO', to: 'IN_PROGRESS' }),
      },
      {
        workspaceId: teamWs.id,
        actorId: an.id,
        entityType: 'issue',
        entityId: issue11.id,
        action: 'created',
        payload: JSON.stringify({ identifier: issue11.identifier, title: issue11.title }),
      },
    ],
  });

  console.log('Seed completed successfully!');
  console.log('Demo accounts (password: password123):');
  console.log('  - an@evolve.dev   (OWNER)');
  console.log('  - binh@evolve.dev (MEMBER)');
  console.log('  - chi@evolve.dev  (MEMBER)');
  console.log('  - nam@evolve.dev  (VIEWER)');
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
