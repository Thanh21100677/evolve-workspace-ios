import 'dotenv/config';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app';

const app = createApp();

describe('Evolve API integration tests', () => {
  let anToken = '';
  let binhToken = '';
  let namToken = '';
  let teamWsId = '';
  let personalWsId = '';
  let projectId = '';
  let createdIssueId = '';
  let createdDocId = '';
  let createdViewId = '';

  it('GET /api/health returns ok and db up', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.db).toBe('up');
  });

  it('Authenticates seeded accounts (OWNER, MEMBER, VIEWER)', async () => {
    const [rAn, rBinh, rNam] = await Promise.all([
      request(app).post('/api/auth/login').send({ email: 'an@evolve.dev', password: 'password123' }),
      request(app).post('/api/auth/login').send({ email: 'binh@evolve.dev', password: 'password123' }),
      request(app).post('/api/auth/login').send({ email: 'nam@evolve.dev', password: 'password123' }),
    ]);

    expect(rAn.status).toBe(200);
    expect(rBinh.status).toBe(200);
    expect(rNam.status).toBe(200);

    anToken = rAn.body.token;
    binhToken = rBinh.body.token;
    namToken = rNam.body.token;
  });

  it('Isolates workspaces and enforces RBAC roles', async () => {
    const wsRes = await request(app).get('/api/workspaces').set('Authorization', `Bearer ${anToken}`);
    expect(wsRes.status).toBe(200);
    expect(wsRes.body.length).toBeGreaterThanOrEqual(2);

    const teamWs = wsRes.body.find((w: { slug: string }) => w.slug === 'evolve-team');
    const personalWs = wsRes.body.find((w: { slug: string }) => w.slug === 'personal-an');
    expect(teamWs).toBeTruthy();
    expect(personalWs).toBeTruthy();
    teamWsId = teamWs.id;
    personalWsId = personalWs.id;

    // Binh is NOT in personal-an workspace -> 403
    const forbiddenRes = await request(app)
      .get('/api/issues')
      .set('Authorization', `Bearer ${binhToken}`)
      .set('X-Workspace-Id', personalWsId);
    expect(forbiddenRes.status).toBe(403);

    // Nam is VIEWER in evolve-team -> can read issues, cannot create project
    const viewerRead = await request(app)
      .get('/api/issues')
      .set('Authorization', `Bearer ${namToken}`)
      .set('X-Workspace-Id', teamWsId);
    expect(viewerRead.status).toBe(200);
    expect(viewerRead.body.length).toBeGreaterThan(5);

    const viewerWrite = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${namToken}`)
      .set('X-Workspace-Id', teamWsId)
      .send({ name: 'Blocked', key: 'BLK' });
    expect(viewerWrite.status).toBe(403);
  });

  it('Supports Issue CRUD, Kanban /move reordering, and Activity logging', async () => {
    const projectsRes = await request(app)
      .get('/api/projects')
      .set('Authorization', `Bearer ${anToken}`)
      .set('X-Workspace-Id', teamWsId);
    expect(projectsRes.status).toBe(200);
    projectId = projectsRes.body[0].id;

    const createRes = await request(app)
      .post('/api/issues')
      .set('Authorization', `Bearer ${anToken}`)
      .set('X-Workspace-Id', teamWsId)
      .send({
        projectId,
        title: 'API Test Issue',
        status: 'TODO',
        priority: 'HIGH',
        startDate: '2026-12-18',
        dueDate: '2026-12-22',
      });
    expect(createRes.status).toBe(201);
    createdIssueId = createRes.body.id;

    const moveRes = await request(app)
      .patch(`/api/issues/${createdIssueId}/move`)
      .set('Authorization', `Bearer ${anToken}`)
      .set('X-Workspace-Id', teamWsId)
      .send({ status: 'IN_PROGRESS' });
    expect(moveRes.status).toBe(200);
    expect(moveRes.body.status).toBe('IN_PROGRESS');

    const actRes = await request(app)
      .get(`/api/issues/${createdIssueId}/activity`)
      .set('Authorization', `Bearer ${anToken}`)
      .set('X-Workspace-Id', teamWsId);
    expect(actRes.status).toBe(200);
    expect(actRes.body.length).toBeGreaterThanOrEqual(2);
  });

  it('Supports hierarchical Notion Docs and linking issues', async () => {
    const docRes = await request(app)
      .post('/api/docs')
      .set('Authorization', `Bearer ${anToken}`)
      .set('X-Workspace-Id', teamWsId)
      .send({
        title: 'Tài liệu kiểm thử API',
        icon: '🧪',
        projectId,
      });
    expect(docRes.status).toBe(201);
    createdDocId = docRes.body.id;

    const linkRes = await request(app)
      .post(`/api/docs/${createdDocId}/links`)
      .set('Authorization', `Bearer ${anToken}`)
      .set('X-Workspace-Id', teamWsId)
      .send({ issueId: createdIssueId });
    expect(linkRes.status).toBe(200);
    expect(linkRes.body.linkedIssues.some((i: { id: string }) => i.id === createdIssueId)).toBe(true);
  });

  it('Creates comment with @mention and triggers Inbox notification for mentioned user', async () => {
    const beforeNotifs = await request(app)
      .get('/api/notifications?unread=true')
      .set('Authorization', `Bearer ${binhToken}`)
      .set('X-Workspace-Id', teamWsId);
    const beforeCount = beforeNotifs.body.unreadCount;

    const cRes = await request(app)
      .post('/api/comments')
      .set('Authorization', `Bearer ${anToken}`)
      .set('X-Workspace-Id', teamWsId)
      .send({
        issueId: createdIssueId,
        body: 'Kiểm tra giúp mình nhé @Trần Thị Bình!',
      });
    expect(cRes.status).toBe(201);
    expect(cRes.body.mentions.length).toBeGreaterThanOrEqual(1);

    const afterNotifs = await request(app)
      .get('/api/notifications?unread=true')
      .set('Authorization', `Bearer ${binhToken}`)
      .set('X-Workspace-Id', teamWsId);
    expect(afterNotifs.body.unreadCount).toBe(beforeCount + 1);
  });

  it('Supports Saved Views and Workspace Analytics', async () => {
    const viewRes = await request(app)
      .post('/api/views')
      .set('Authorization', `Bearer ${anToken}`)
      .set('X-Workspace-Id', teamWsId)
      .send({
        name: 'Test Table View',
        type: 'table',
        config: { statuses: ['IN_PROGRESS'] },
      });
    expect(viewRes.status).toBe(201);
    createdViewId = viewRes.body.id;

    const analyticsRes = await request(app)
      .get(`/api/workspaces/${teamWsId}/analytics`)
      .set('Authorization', `Bearer ${anToken}`);
    expect(analyticsRes.status).toBe(200);
    expect(analyticsRes.body.totalIssues).toBeGreaterThan(0);
    expect(analyticsRes.body.totalDocs).toBeGreaterThan(0);
  });

  it('Cleans up created test entities', async () => {
    await request(app)
      .delete(`/api/views/${createdViewId}`)
      .set('Authorization', `Bearer ${anToken}`)
      .set('X-Workspace-Id', teamWsId);
    await request(app)
      .delete(`/api/docs/${createdDocId}`)
      .set('Authorization', `Bearer ${anToken}`)
      .set('X-Workspace-Id', teamWsId);
    await request(app)
      .delete(`/api/issues/${createdIssueId}`)
      .set('Authorization', `Bearer ${anToken}`)
      .set('X-Workspace-Id', teamWsId);
  });
});
