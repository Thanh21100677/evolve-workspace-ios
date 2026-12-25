export type Status = 'BACKLOG' | 'TODO' | 'IN_PROGRESS' | 'DONE' | 'CANCELED';
export type Priority = 'NO_PRIORITY' | 'URGENT' | 'HIGH' | 'MEDIUM' | 'LOW';
export type WorkspaceRole = 'OWNER' | 'MEMBER' | 'VIEWER';
export type ViewType = 'list' | 'board' | 'table' | 'calendar' | 'timeline';

export interface User {
  id: string;
  name: string;
  email: string;
  avatarColor: string;
  avatarUrl: string | null;
}

export interface WorkspaceSummary {
  id: string;
  name: string;
  slug: string;
  icon: string;
  description: string | null;
  role: WorkspaceRole;
  memberCount: number;
  projectCount: number;
  docCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceMember {
  workspaceId: string;
  userId: string;
  role: WorkspaceRole;
  joinedAt: string;
  user: User;
}

export interface Project {
  id: string;
  workspaceId: string;
  name: string;
  key: string;
  description: string | null;
  icon: string;
  color: string;
  issueCount: number;
  doneCount: number;
  docCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Label {
  id: string;
  workspaceId: string;
  name: string;
  color: string;
}

export interface IssueLinkedDoc {
  id: string;
  title: string;
  icon: string;
}

export interface Issue {
  id: string;
  projectId: string;
  number: number;
  identifier: string;
  title: string;
  description: string | null;
  status: Status;
  priority: Priority;
  rank: string;
  startDate: string | null;
  dueDate: string | null;
  assigneeId: string | null;
  creatorId: string | null;
  project: { id: string; key: string; name: string; icon: string; color: string };
  assignee: User | null;
  creator: User | null;
  labels: { id: string; name: string; color: string }[];
  linkedDocs: IssueLinkedDoc[];
  commentCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface DocLinkedIssue {
  id: string;
  identifier: string;
  title: string;
  status: Status;
  priority: Priority;
}

export interface DocPage {
  id: string;
  workspaceId: string;
  projectId: string | null;
  parentId: string | null;
  authorId: string;
  title: string;
  icon: string;
  coverColor: string | null;
  content: string;
  position: number;
  author: User;
  project: { id: string; key: string; name: string; icon: string; color: string } | null;
  linkedIssues: DocLinkedIssue[];
  commentCount: number;
  childCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CommentItem {
  id: string;
  issueId: string | null;
  docId: string | null;
  authorId: string;
  body: string;
  mentions: string[];
  author: User;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationItem {
  id: string;
  workspaceId: string;
  type: 'MENTION' | 'ASSIGNED' | 'COMMENT' | 'INVITE' | 'STATUS_CHANGED' | string;
  title: string;
  body: string | null;
  entityType: 'issue' | 'doc' | 'workspace' | string;
  entityId: string;
  readAt: string | null;
  createdAt: string;
  actor: User | null;
}

export interface SavedViewConfig {
  statuses?: Status[];
  priorities?: Priority[];
  assigneeIds?: string[];
  projectIds?: string[];
  labelIds?: string[];
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
  q?: string;
}

export interface SavedView {
  id: string;
  workspaceId: string;
  projectId: string | null;
  name: string;
  type: ViewType;
  config: SavedViewConfig;
  creator: User;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityItem {
  id: string;
  workspaceId: string;
  entityType: string;
  entityId: string;
  action: string;
  payload: Record<string, unknown>;
  createdAt: string;
  actor: User;
}

export interface WorkspaceAnalytics {
  totalIssues: number;
  doneIssues: number;
  inProgressIssues: number;
  overdueIssues: number;
  totalDocs: number;
  totalProjects: number;
  totalMembers: number;
  byStatus: Record<Status, number>;
  byPriority: Record<Priority, number>;
  byAssignee: { user: User; role: WorkspaceRole; total: number; done: number }[];
  projectProgress: {
    id: string;
    key: string;
    name: string;
    icon: string;
    color: string;
    totalIssues: number;
    doneIssues: number;
    docCount: number;
  }[];
}
