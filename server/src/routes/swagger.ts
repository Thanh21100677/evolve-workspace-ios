export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Evolve Workspace API',
    version: '2.0.0',
    description:
      'REST API cho nền tảng quản lý dự án Evolve (Linear x Notion x Monday) dùng chung cho Web và Android APK.',
  },
  servers: [{ url: '/api', description: 'API Base' }],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
  },
  security: [{ bearerAuth: [] }],
  paths: {
    '/health': { get: { tags: ['System'], summary: 'Health check', responses: { '200': { description: 'OK' } } } },
    '/auth/register': { post: { tags: ['Auth'], summary: 'Đăng ký tài khoản', responses: { '201': { description: 'Created' } } } },
    '/auth/login': { post: { tags: ['Auth'], summary: 'Đăng nhập nhận JWT', responses: { '200': { description: 'OK' } } } },
    '/auth/me': { get: { tags: ['Auth'], summary: 'Thông tin người dùng hiện tại', responses: { '200': { description: 'OK' } } } },
    '/workspaces': {
      get: { tags: ['Workspaces'], summary: 'Danh sách workspace', responses: { '200': { description: 'OK' } } },
      post: { tags: ['Workspaces'], summary: 'Tạo workspace mới', responses: { '201': { description: 'Created' } } },
    },
    '/workspaces/{workspaceId}/members': {
      get: { tags: ['Workspaces'], summary: 'Danh sách thành viên & phân quyền', responses: { '200': { description: 'OK' } } },
      post: { tags: ['Workspaces'], summary: 'Mời thành viên theo email (OWNER)', responses: { '201': { description: 'Created' } } },
    },
    '/workspaces/{workspaceId}/analytics': {
      get: { tags: ['Workspaces'], summary: 'Thống kê tiến độ & tổng quan workspace', responses: { '200': { description: 'OK' } } },
    },
    '/workspaces/{workspaceId}/activity': {
      get: { tags: ['Workspaces'], summary: 'Nhật ký hoạt động gần đây', responses: { '200': { description: 'OK' } } },
    },
    '/projects': {
      get: { tags: ['Projects'], summary: 'Danh sách dự án', responses: { '200': { description: 'OK' } } },
      post: { tags: ['Projects'], summary: 'Tạo dự án', responses: { '201': { description: 'Created' } } },
    },
    '/issues': {
      get: { tags: ['Issues'], summary: 'Danh sách công việc (hỗ trợ lọc trạng thái, ưu tiên, người làm, khoảng ngày)', responses: { '200': { description: 'OK' } } },
      post: { tags: ['Issues'], summary: 'Tạo công việc mới', responses: { '201': { description: 'Created' } } },
    },
    '/issues/{id}/move': {
      patch: { tags: ['Issues'], summary: 'Đổi cột và thứ tự Kanban (fractional rank)', responses: { '200': { description: 'OK' } } },
    },
    '/issues/{id}/activity': {
      get: { tags: ['Issues'], summary: 'Lịch sử thay đổi của công việc', responses: { '200': { description: 'OK' } } },
    },
    '/docs': {
      get: { tags: ['Docs (Notion)'], summary: 'Cây tài liệu phân cấp trong workspace', responses: { '200': { description: 'OK' } } },
      post: { tags: ['Docs (Notion)'], summary: 'Tạo trang tài liệu (cha hoặc con)', responses: { '201': { description: 'Created' } } },
    },
    '/docs/{id}/links': {
      post: { tags: ['Docs (Notion)'], summary: 'Liên kết Issue vào trang tài liệu', responses: { '200': { description: 'OK' } } },
    },
    '/comments': {
      get: { tags: ['Comments & @mention'], summary: 'Danh sách bình luận của Issue hoặc Doc', responses: { '200': { description: 'OK' } } },
      post: { tags: ['Comments & @mention'], summary: 'Gửi bình luận kèm @mention (tự sinh Notification)', responses: { '201': { description: 'Created' } } },
    },
    '/notifications': {
      get: { tags: ['Inbox'], summary: 'Danh sách thông báo & số chưa đọc', responses: { '200': { description: 'OK' } } },
    },
    '/notifications/read-all': {
      post: { tags: ['Inbox'], summary: 'Đánh dấu tất cả thông báo đã đọc', responses: { '200': { description: 'OK' } } },
    },
    '/views': {
      get: { tags: ['Saved Views (Monday)'], summary: 'Danh sách Saved Views', responses: { '200': { description: 'OK' } } },
      post: { tags: ['Saved Views (Monday)'], summary: 'Lưu góc nhìn & bộ lọc hiện tại', responses: { '201': { description: 'Created' } } },
    },
  },
};
