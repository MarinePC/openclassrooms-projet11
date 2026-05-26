//src/type/index.ts

// ===== UTILISATEUR =====
export interface User {
  id: string
  email: string
  name: string | null
  createdAt: string
}

// ===== AUTH =====
export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  email: string
  password: string
  name?: string
}

// ===== PROJET =====
export type ProjectRole = 'OWNER' | 'ADMIN' | 'CONTRIBUTOR'

export interface ProjectMember {
  id: string
  role: ProjectRole
  user: User
  joinedAt: string
}

export interface Project {
  id: string
  name: string
  description: string | null
  ownerId: string
  owner: User
  members: ProjectMember[]
  createdAt: string
  updatedAt: string
  _count?: { tasks: number }
  userRole?: 'OWNER' | 'ADMIN' | 'CONTRIBUTOR'
}

// ===== TÂCHE =====
export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE' | 'CANCELLED'
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'

export interface TaskAssignee {
  id: string
  user: User
  assignedAt: string
}

export interface Comment {
  id: string
  content: string
  author: User
  createdAt: string
  updatedAt: string
}

export interface Task {
  id: string
  title: string
  description: string | null
  status: TaskStatus
  priority: TaskPriority
  dueDate: string | null
  projectId: string
  project?: {
    id: string
    name: string
  }
  assignees: TaskAssignee[]
  comments: Comment[]
  createdAt: string
  updatedAt: string
}