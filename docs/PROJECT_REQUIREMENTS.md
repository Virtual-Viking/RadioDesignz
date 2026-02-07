# RadioDesignz - Project Documentation

> **AI-Powered Project Management Platform**  
> *Designing the Future*

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Target Users & Use Cases](#target-users--use-cases)
3. [Technical Architecture](#technical-architecture)
4. [Microservices Architecture](#microservices-architecture)
5. [Data Models](#data-models)
6. [File Management System](#file-management-system)
7. [Features List](#features-list)
8. [Pages & Screens](#pages--screens)
9. [User Flows](#user-flows)
10. [Third-Party Integrations](#third-party-integrations)
11. [Security Requirements](#security-requirements)
12. [Project Milestones](#project-milestones)
13. [Related Documentation](#related-documentation)

---

## Project Overview

RadioDesignz is an AI-powered online platform designed to manage projects across various categories and collaboration models. The platform enables seamless project management for individuals, corporations, and multi-party collaborations.

### Supported Project Categories

- Software Development / Coding
- Construction
- Site Survey
- Site Recce
- Interior Design
- Floor Plan Design
- Wood Work
- Furnishing
- And more (customizable)

### Collaboration Models

| Model | Description |
|-------|-------------|
| **Individual** | Personal project management (e.g., freelancer, plumber, electrician) |
| **Corporate** | Company-wide project management with employees and teams |
| **Multi-Party** | Collaboration between individuals and/or companies with formal agreements |

---

## Target Users & Use Cases

### Individual Users
- Freelancers managing personal projects
- Tradespeople (plumbers, electricians, contractors)
- Independent consultants
- Solo entrepreneurs

### Corporate Users
- Project managers
- Team leads
- Department heads
- Company administrators
- Employees assigned to projects

### Multi-Party Collaboration
- **Individual ↔ Company**: Freelancer contracted by a corporation
- **Individual ↔ Individual**: Two freelancers collaborating
- **Company ↔ Company**: B2B project collaboration

---

## Technical Architecture

### Cloud Infrastructure (Google Cloud Platform)

```
┌─────────────────────────────────────────────────────────────────┐
│                    Google Cloud Platform                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐   │
│  │   Cloud      │  │   Cloud      │  │    Cloud Functions   │   │
│  │   Run        │  │   Storage    │  │    (Serverless)      │   │
│  │   (Backend)  │  │   (Bucket)   │  │                      │   │
│  └──────────────┘  └──────────────┘  └──────────────────────┘   │
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐   │
│  │   Cloud      │  │   Pub/Sub    │  │    Cloud             │   │
│  │   SQL        │  │   (Events)   │  │    CDN               │   │
│  │   (Database) │  │              │  │                      │   │
│  └──────────────┘  └──────────────┘  └──────────────────────┘   │
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐   │
│  │   Firebase   │  │   Cloud      │  │    Identity          │   │
│  │   (Realtime) │  │   Scheduler  │  │    Platform          │   │
│  └──────────────┘  └──────────────┘  └──────────────────────┘   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Recommended Tech Stack

#### Frontend
| Technology | Purpose |
|------------|---------|
| **React / Next.js** | UI Framework with SSR support |
| **TypeScript** | Type-safe development |
| **Tailwind CSS** | Utility-first styling |
| **Zustand / Redux** | State management |
| **React Query** | Server state & caching |
| **Phoenix JS Client** | WebSocket real-time communication |

#### Backend - API Services
| Technology | Purpose |
|------------|---------|
| **Node.js / NestJS** | Main API Framework |
| **TypeScript** | Type-safe backend |
| **Prisma** | ORM for database operations |
| **Bull / BullMQ** | Job queues |
| **Redis** | Caching & session management |

#### Backend - Messaging Service (Separate)
| Technology | Purpose |
|------------|---------|
| **Elixir / Phoenix** | Real-time messaging framework |
| **BEAM VM** | High concurrency runtime (2M+ connections/server) |
| **Phoenix Channels** | WebSocket handling |
| **Phoenix Presence** | Online status & typing indicators |
| **NATS + JetStream** | Ultra-fast message broker (<1ms latency) |

> **Note**: See [MESSAGING_ARCHITECTURE.md](./MESSAGING_ARCHITECTURE.md) for detailed messaging system documentation.

#### Database
| Technology | Purpose |
|------------|---------|
| **Google Cloud SQL (PostgreSQL)** | Primary relational database |
| **Redis (Memorystore)** | Cache, sessions, presence data |

#### Storage & File Management
| Technology | Purpose |
|------------|---------|
| **Google Cloud Storage** | File storage with lifecycle management |
| **Cloud CDN** | Global file delivery with signed URLs |
| **Storage Classes** | Hot (Standard), Nearline (30+ days), Coldline (90+ days) |

#### File Upload Features
| Feature | Implementation |
|---------|----------------|
| **Chunked Upload** | 10MB chunks for large files (up to 10GB) |
| **Resumable** | Track uploaded chunks, resume from interruption |
| **Deduplication** | SHA-256 hash matching (30-50% storage savings) |
| **Virus Scanning** | Cloud Functions integration |

---

## Microservices Architecture

The platform is designed as a collection of loosely coupled microservices for scalability and maintainability.

```
┌─────────────────────────────────────────────────────────────────────────┐
│                              API Gateway                                 │
│                        (Authentication, Rate Limiting)                   │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
        ┌───────────────────────────┼───────────────────────────┐
        │                           │                           │
        ▼                           ▼                           ▼
┌───────────────┐         ┌───────────────┐         ┌───────────────┐
│    Auth       │         │    User       │         │   Project     │
│    Service    │         │    Service    │         │   Service     │
└───────────────┘         └───────────────┘         └───────────────┘
        │                           │                           │
        ▼                           ▼                           ▼
┌───────────────┐         ┌───────────────┐         ┌───────────────┐
│   Company     │         │    Task       │         │   Contract    │
│   Service     │         │    Service    │         │   Service     │
└───────────────┘         └───────────────┘         └───────────────┘
        │                           │                           │
        ▼                           ▼                           ▼
┌───────────────┐         ┌───────────────┐         ┌───────────────┐
│   Messaging   │         │   Calendar    │         │   Payment     │
│   Service     │         │   Service     │         │   Service     │
└───────────────┘         └───────────────┘         └───────────────┘
        │                           │                           │
        ▼                           ▼                           ▼
┌───────────────┐         ┌───────────────┐         ┌───────────────┐
│ Notification  │         │    Site       │         │   Survey      │
│   Service     │         │   Service     │         │   Service     │
└───────────────┘         └───────────────┘         └───────────────┘
        │                           │                           │
        ▼                           ▼                           ▼
┌───────────────┐         ┌───────────────┐         ┌───────────────┐
│    AI/ML      │         │   Meeting     │         │   Analytics   │
│   Service     │         │   Service     │         │   Service     │
└───────────────┘         └───────────────┘         └───────────────┘
```

### Service Descriptions

| Service | Technology | Responsibility |
|---------|------------|----------------|
| **Auth Service** | NestJS | User authentication, OAuth, JWT management, session handling |
| **User Service** | NestJS | User profiles, preferences, account management |
| **Company Service** | NestJS | Corporate entities, employee management, approvals |
| **Project Service** | NestJS | Project CRUD, milestones, category-specific forms |
| **Task Service** | NestJS | Tasks, subtasks, assignments, deadlines, status updates |
| **Contract Service** | NestJS | Proposals, agreements, legal documents, multi-party workflows |
| **Messaging Service** | **Phoenix/Elixir** | Real-time chat via Phoenix Channels, NATS pub/sub, group messaging (2M+ connections/server) |
| **File Service** | NestJS | Chunked uploads, deduplication, Cloud Storage management, signed URLs |
| **Calendar Service** | NestJS | Events, schedules, Google Calendar sync |
| **Payment Service** | NestJS | Budgets, invoices, expense tracking, payment processing |
| **Notification Service** | NestJS | Push notifications, email alerts, in-app notifications |
| **Site Service** | NestJS | Location management, Google Maps/Earth integration |
| **Survey Service** | NestJS | Site surveys, recce management, reports |
| **Meeting Service** | NestJS | Video meeting scheduling, Google Meet integration |
| **AI/ML Service** | Python/NestJS | Intelligent suggestions, Kanban auto-generation, analytics |
| **Analytics Service** | NestJS | Dashboards, reports, data visualization |

> **Messaging Service Note**: The messaging service uses Elixir/Phoenix for its superior concurrency model (BEAM VM). A single Phoenix server can handle 2+ million concurrent WebSocket connections. See [MESSAGING_ARCHITECTURE.md](./MESSAGING_ARCHITECTURE.md) for details.

---

## Data Models

### Core Entities

#### User
```typescript
interface User {
  id: string;                    // UUID
  email: string;                 // Unique
  passwordHash: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  profilePicture?: string;       // URL to Cloud Storage
  coverPicture?: string;         // URL to Cloud Storage
  bio?: string;
  gender?: 'male' | 'female' | 'other' | 'prefer_not_to_say';
  dateOfBirth?: Date;
  
  // Address
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  status: 'active' | 'inactive' | 'suspended';
  
  // Relationships
  companyMemberships: CompanyMember[];
  projects: ProjectMember[];
  tasks: TaskAssignment[];
}
```

#### Company
```typescript
interface Company {
  id: string;                    // UUID
  name: string;
  slug: string;                  // URL-friendly identifier
  logo?: string;                 // URL to Cloud Storage
  description?: string;
  industry?: string;
  website?: string;
  
  // Address
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  
  // Contact
  email?: string;
  phone?: string;
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
  ownerId: string;               // User who created/owns the company
  
  // Settings
  settings: CompanySettings;
  
  // Relationships
  members: CompanyMember[];
  projects: Project[];
}

interface CompanyMember {
  id: string;
  companyId: string;
  userId: string;
  role: 'owner' | 'admin' | 'manager' | 'member';
  jobTitle?: string;
  department?: string;
  employmentType?: 'full_time' | 'part_time' | 'contract' | 'intern';
  joiningDate?: Date;
  status: 'pending' | 'approved' | 'rejected' | 'removed';
  createdAt: Date;
  updatedAt: Date;
}
```

#### Project
```typescript
interface Project {
  id: string;                    // UUID
  projectCode: string;           // Human-readable ID (e.g., PRJ-2024-001)
  name: string;
  description?: string;
  
  // Categorization
  category: ProjectCategory;
  subcategory?: string;
  
  // Timeline
  startDate: Date;
  endDate: Date;
  actualStartDate?: Date;
  actualEndDate?: Date;
  
  // Budget
  estimatedBudget: number;
  currency: string;
  actualSpent: number;
  
  // Status
  status: 'draft' | 'active' | 'on_hold' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  progress: number;              // 0-100
  
  // Ownership
  ownerId: string;               // User ID
  ownerType: 'individual' | 'company';
  companyId?: string;            // If corporate project
  
  // Location (for construction/site projects)
  siteInfo?: SiteInfo;
  
  // Category-specific metadata
  categoryMetadata: Record<string, any>;
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
  
  // Relationships
  milestones: Milestone[];
  members: ProjectMember[];
  contracts: Contract[];
  documents: Document[];
}

type ProjectCategory = 
  | 'software_development'
  | 'construction'
  | 'site_survey'
  | 'site_recce'
  | 'interior_design'
  | 'floor_plan'
  | 'wood_work'
  | 'furnishing'
  | 'other';

interface SiteInfo {
  name: string;
  address: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  carpetArea?: number;
  plotArea?: number;
  floors?: number;
  googleEarthLink?: string;
}
```

#### Milestone
```typescript
interface Milestone {
  id: string;
  projectId: string;
  name: string;
  description?: string;
  
  // Timeline
  startDate: Date;
  endDate: Date;
  actualStartDate?: Date;
  actualEndDate?: Date;
  
  // Budget
  budget: number;
  actualSpent: number;
  
  // Status
  status: 'pending' | 'in_progress' | 'completed' | 'blocked';
  progress: number;
  order: number;                 // Sequence in project
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
  
  // Relationships
  tasks: Task[];
  delegations: Delegation[];
}
```

#### Task
```typescript
interface Task {
  id: string;
  projectId?: string;            // Optional for personal tasks
  milestoneId?: string;
  parentTaskId?: string;         // For subtasks
  
  title: string;
  description?: string;
  
  // Timeline
  startDate?: Date;
  dueDate: Date;
  completedAt?: Date;
  
  // Status
  status: 'todo' | 'in_progress' | 'review' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  
  // Assignment
  creatorId: string;
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
  
  // Relationships
  assignees: TaskAssignment[];
  subtasks: Task[];
  attachments: Attachment[];
  comments: Comment[];
  updates: TaskUpdate[];
}

interface TaskAssignment {
  id: string;
  taskId: string;
  userId: string;
  assignedBy: string;
  assignedAt: Date;
  status: 'assigned' | 'accepted' | 'declined';
}

interface TaskUpdate {
  id: string;
  taskId: string;
  userId: string;
  content: string;
  attachments: Attachment[];
  createdAt: Date;
}
```

#### Contract (Multi-Party Workflow)
```typescript
interface Contract {
  id: string;
  projectId?: string;
  milestoneId?: string;
  taskId?: string;
  
  title: string;
  description?: string;
  
  // Parties
  initiatorId: string;
  initiatorType: 'individual' | 'company';
  initiatorCompanyId?: string;
  
  receiverId: string;
  receiverType: 'individual' | 'company';
  receiverCompanyId?: string;
  
  // Proposal
  proposal: {
    scope: string;
    estimatedBudget: number;
    currency: string;
    startDate: Date;
    endDate: Date;
    terms: string;
  };
  
  // Status
  status: 'draft' | 'proposal_sent' | 'proposal_accepted' | 'agreement_pending' | 
          'agreement_signed' | 'active' | 'completed' | 'disputed' | 'cancelled';
  
  // Documents
  documents: ContractDocument[];
  
  // Confidentiality
  confidentialityAgreed: boolean;
  confidentialitySignedAt?: Date;
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
  signedAt?: Date;
  completedAt?: Date;
}

interface ContractDocument {
  id: string;
  contractId: string;
  type: 'proposal' | 'agreement' | 'nda' | 'amendment' | 'other';
  name: string;
  fileUrl: string;
  uploadedBy: string;
  signedBy: string[];
  createdAt: Date;
}
```

#### Message
```typescript
interface Conversation {
  id: string;
  type: 'direct' | 'group' | 'project';
  name?: string;                 // For group chats
  projectId?: string;
  
  createdAt: Date;
  updatedAt: Date;
  lastMessageAt?: Date;
  
  participants: ConversationParticipant[];
  messages: Message[];
}

interface ConversationParticipant {
  id: string;
  conversationId: string;
  userId: string;
  role: 'admin' | 'member';
  joinedAt: Date;
  lastReadAt?: Date;
  isMuted: boolean;
}

interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  
  content: string;
  type: 'text' | 'image' | 'file' | 'system';
  
  attachments: Attachment[];
  
  // Delivery status
  status: 'sent' | 'delivered' | 'read';
  deliveredAt?: Date;
  readBy: MessageRead[];
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
  isEdited: boolean;
  isDeleted: boolean;
}

interface MessageRead {
  userId: string;
  readAt: Date;
}
```

#### Calendar Event
```typescript
interface CalendarEvent {
  id: string;
  userId: string;
  
  title: string;
  description?: string;
  
  // Time
  startTime: Date;
  endTime: Date;
  allDay: boolean;
  timezone: string;
  
  // Recurrence
  recurrence?: {
    frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
    interval: number;
    endDate?: Date;
    count?: number;
  };
  
  // Location
  location?: string;
  isVirtual: boolean;
  meetingLink?: string;
  
  // Associations
  projectId?: string;
  taskId?: string;
  meetingId?: string;
  
  // Google Calendar Sync
  googleEventId?: string;
  isSynced: boolean;
  
  // Attendees
  attendees: EventAttendee[];
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
}

interface EventAttendee {
  id: string;
  eventId: string;
  userId: string;
  status: 'pending' | 'accepted' | 'declined' | 'tentative';
  respondedAt?: Date;
}
```

#### Meeting
```typescript
interface Meeting {
  id: string;
  title: string;
  description?: string;
  
  // Organizer
  organizerId: string;
  
  // Time
  scheduledAt: Date;
  duration: number;              // Minutes
  
  // Meeting Platform
  platform: 'google_meet' | 'zoom' | 'teams' | 'other';
  meetingUrl?: string;
  meetingId?: string;
  
  // Status
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  
  // Associations
  projectId?: string;
  contractId?: string;
  
  // Participants
  participants: MeetingParticipant[];
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
}

interface MeetingParticipant {
  id: string;
  meetingId: string;
  userId: string;
  status: 'invited' | 'accepted' | 'declined' | 'joined';
  joinedAt?: Date;
  leftAt?: Date;
}
```

#### Payment / Finance
```typescript
interface Budget {
  id: string;
  projectId: string;
  
  totalBudget: number;
  allocatedBudget: number;
  spentAmount: number;
  currency: string;
  
  // Breakdown
  allocations: BudgetAllocation[];
  
  createdAt: Date;
  updatedAt: Date;
}

interface BudgetAllocation {
  id: string;
  budgetId: string;
  milestoneId?: string;
  category: string;
  amount: number;
  spent: number;
}

interface Transaction {
  id: string;
  projectId?: string;
  milestoneId?: string;
  contractId?: string;
  
  type: 'income' | 'expense';
  category: string;
  amount: number;
  currency: string;
  
  description?: string;
  reference?: string;
  
  // Payment details
  paymentMethod?: string;
  paymentStatus: 'pending' | 'completed' | 'failed' | 'refunded';
  
  // Invoice
  invoiceId?: string;
  
  transactionDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

interface Invoice {
  id: string;
  invoiceNumber: string;
  
  // Parties
  fromUserId?: string;
  fromCompanyId?: string;
  toUserId?: string;
  toCompanyId?: string;
  
  // Details
  items: InvoiceItem[];
  subtotal: number;
  tax: number;
  total: number;
  currency: string;
  
  // Status
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';
  dueDate: Date;
  paidAt?: Date;
  
  // Associations
  projectId?: string;
  contractId?: string;
  
  createdAt: Date;
  updatedAt: Date;
}
```

#### Notification
```typescript
interface Notification {
  id: string;
  userId: string;
  
  type: NotificationType;
  title: string;
  message: string;
  
  // Reference
  entityType?: 'project' | 'task' | 'message' | 'contract' | 'meeting' | 'company';
  entityId?: string;
  
  // Status
  isRead: boolean;
  readAt?: Date;
  
  // Delivery
  channels: ('in_app' | 'email' | 'push')[];
  
  createdAt: Date;
}

type NotificationType =
  | 'task_assigned'
  | 'task_updated'
  | 'task_completed'
  | 'task_deadline'
  | 'project_update'
  | 'message_received'
  | 'contract_proposal'
  | 'contract_signed'
  | 'meeting_scheduled'
  | 'meeting_reminder'
  | 'company_invite'
  | 'company_approved'
  | 'payment_received'
  | 'payment_due';
```

#### File (Large File Support)
```typescript
interface File {
  id: string;                    // UUID
  
  // Storage reference (NOT the actual file content)
  storageBucket: string;
  storagePath: string;           // "uploads/2026/02/abc123.zip"
  storageClass: 'STANDARD' | 'NEARLINE' | 'COLDLINE';
  
  // File info
  originalName: string;
  mimeType: string;
  sizeBytes: number;             // Supports up to 10GB+
  
  // Deduplication
  contentHash: string;           // SHA-256 hash
  referenceCount: number;        // For cleanup when no references
  
  // Processing status
  hasThumbnail: boolean;
  thumbnailPath?: string;
  isVirusScanned: boolean;
  virusScanResult?: 'clean' | 'infected' | 'error';
  
  // Chunked upload tracking
  uploadId?: string;
  totalChunks?: number;
  uploadedChunks: number;
  uploadStatus: 'pending' | 'uploading' | 'processing' | 'complete' | 'failed';
  
  // Ownership
  uploadedBy: string;            // User ID
  projectId?: string;            // Optional project association
  
  // Access control
  visibility: 'private' | 'project' | 'company' | 'public';
  
  // Timestamps
  createdAt: Date;
  updatedAt: Date;
  lastAccessedAt?: Date;         // For storage lifecycle management
  
  // Soft delete
  isDeleted: boolean;
  deletedAt?: Date;
}

interface FileShare {
  id: string;
  fileId: string;
  
  // Share target (one of these)
  sharedWithUser?: string;
  sharedWithProject?: string;
  sharedWithCompany?: string;
  sharedWithConversation?: string;
  
  // Permissions
  canView: boolean;
  canDownload: boolean;
  canReshare: boolean;
  canDelete: boolean;
  
  // Tracking
  sharedBy: string;
  sharedAt: Date;
  expiresAt?: Date;              // Optional expiry
  lastAccessedAt?: Date;
  accessCount: number;
}

interface VirtualFolder {
  id: string;
  userId: string;
  
  name: string;
  parentId?: string;
  path: string;                  // Materialized: "/Projects/Alpha/Documents"
  
  // Auto-generated folders
  sourceType?: 'manual' | 'project' | 'conversation' | 'task';
  sourceId?: string;
  
  createdAt: Date;
  updatedAt: Date;
}

interface ChunkedUpload {
  id: string;                    // Upload session ID
  fileId?: string;               // Set after completion
  
  filename: string;
  mimeType: string;
  totalSize: number;
  contentHash: string;
  
  chunkSize: number;             // Default: 10MB
  totalChunks: number;
  uploadedChunks: number[];      // Array of completed chunk indexes
  
  status: 'pending' | 'uploading' | 'composing' | 'complete' | 'failed' | 'expired';
  
  uploadedBy: string;
  projectId?: string;
  folderId?: string;
  
  createdAt: Date;
  expiresAt: Date;               // Upload sessions expire after 24h
}
```

---

## File Management System

The platform includes a comprehensive file management system supporting large files (2GB-10GB), permanent storage, and organization across projects, tasks, and messages.

> **Detailed Documentation**: See [MESSAGING_ARCHITECTURE.md](./MESSAGING_ARCHITECTURE.md) for complete technical specifications.

### Design Philosophy (Telegram Model)

| Aspect | Our Approach | Benefit |
|--------|--------------|---------|
| **Storage** | Permanent (not temporary) | Files always re-downloadable |
| **Size Limit** | Up to 10GB | Large project files supported |
| **Deduplication** | SHA-256 hash matching | 30-50% storage cost savings |
| **Delivery** | CDN with signed URLs | Fast global downloads |
| **Organization** | Virtual folders | Files in multiple locations |

### File Integration Points

Files can be attached to and accessed from multiple areas of the platform:

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    FILE INTEGRATION ACROSS PLATFORM                      │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  PROJECTS                          TASKS                                │
│  ─────────                         ─────                                │
│  • Project documents               • Task attachments                   │
│  • Design files                    • Task update submissions            │
│  • Site survey data                • Deliverables                       │
│  • Floor plans                     • Progress photos/videos             │
│                                                                         │
│  MESSAGES                          FILE PORTAL                          │
│  ────────                          ───────────                          │
│  • Chat attachments                • Unified file browser               │
│  • Group file sharing              • Virtual folder organization        │
│  • Large file transfer             • Search across all files            │
│  • Auto-organized by chat          • Quick preview & download           │
│                                                                         │
│  CONTRACTS                         SURVEYS                              │
│  ─────────                         ───────                              │
│  • Proposals                       • Survey reports                     │
│  • Agreements                      • Site photos/videos                 │
│  • NDAs                            • Drone footage                      │
│  • Legal documents                 • Documentation                      │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### Chunked Upload Flow

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    LARGE FILE UPLOAD (10GB Example)                      │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  1. INITIALIZE                                                          │
│     Client sends: filename, size, SHA-256 hash                         │
│     Server returns: uploadId, chunkSize (10MB), totalChunks (1024)     │
│                                                                         │
│  2. DEDUPLICATION CHECK                                                 │
│     If hash exists → Instant complete (no upload needed)               │
│     If new file → Proceed with upload                                  │
│                                                                         │
│  3. PARALLEL UPLOAD                                                     │
│     Upload 5 chunks simultaneously                                      │
│     Stream directly to Cloud Storage (not through app server)          │
│     Progress tracked in real-time via NATS                             │
│                                                                         │
│  4. RESUME ON INTERRUPTION                                              │
│     Query: GET /uploads/{id}/status                                    │
│     Returns: uploadedChunks[], missingChunks[]                         │
│     Resume from where left off                                         │
│                                                                         │
│  5. COMPLETE                                                            │
│     Server composes chunks into final file                             │
│     Virus scan triggered                                               │
│     Thumbnail generated (if applicable)                                │
│     File record created                                                │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### Storage Lifecycle Management

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    AUTOMATIC STORAGE OPTIMIZATION                        │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   File Age        Storage Class       Cost/GB/Month    Access Time     │
│   ────────        ─────────────       ─────────────    ───────────     │
│   0-30 days       Standard (Hot)      $0.020           Instant         │
│   30-90 days      Nearline            $0.010           <1 second       │
│   90+ days        Coldline            $0.004           <5 seconds      │
│                                                                         │
│   Lifecycle rules automatically transition files based on:              │
│   • Last access date                                                    │
│   • File type (e.g., keep videos in Standard longer)                   │
│   • Project status (completed projects → Coldline)                     │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Features List

### Authentication & Authorization

- [ ] Email/Password registration
- [ ] Password strength validation (min 10 chars, lowercase, uppercase, number, symbol)
- [ ] Live password strength indicator
- [ ] Email verification
- [ ] Google OAuth integration
- [ ] JWT-based authentication
- [ ] Role-based access control (RBAC)
- [ ] Session management
- [ ] Password reset functionality
- [ ] Two-factor authentication (future)

### User Management

- [ ] User profile creation
- [ ] Profile editing (personal details)
- [ ] Profile picture upload
- [ ] Cover picture upload
- [ ] Corporate affiliation selection
- [ ] Account settings
- [ ] Notification preferences
- [ ] Privacy settings
- [ ] Account deletion

### Company Management

- [ ] Company registration
- [ ] Company profile management
- [ ] Employee invitation
- [ ] Employee approval workflow (LinkedIn-style)
- [ ] Department management
- [ ] Role assignment
- [ ] Employee directory
- [ ] Company settings

### Project Management

- [ ] Project creation with category-specific forms
- [ ] Dynamic form fields based on category
- [ ] Custom form builder (settings)
- [ ] Milestone management
- [ ] Budget allocation & tracking
- [ ] Budget visualization widget
- [ ] Project status tracking
- [ ] Progress calculation
- [ ] Project filtering & sorting
- [ ] Multiple view modes:
  - [ ] List view
  - [ ] Grid view
  - [ ] Kanban board (auto-generated)
- [ ] Project delegation (full/partial)
- [ ] Project archiving
- [ ] Project templates

### Task Management

- [ ] Task creation
- [ ] Subtask support
- [ ] Task assignment
- [ ] Deadline management
- [ ] Priority levels
- [ ] Task status updates
- [ ] Task comments
- [ ] File attachments
- [ ] Task updates with media (images/videos)
- [ ] Personal tasks (independent of projects)
- [ ] Task notifications
- [ ] Recurring tasks

### Contract & Multi-Party Workflow

- [ ] Proposal creation
- [ ] Proposal sending/receiving
- [ ] Budget estimation
- [ ] Agreement generation
- [ ] Digital document signing
- [ ] NDA/Confidentiality agreements
- [ ] Document exchange
- [ ] Workflow status tracking
- [ ] Contract history
- [ ] Dispute management

### Messaging (Phoenix + NATS)

> See [MESSAGING_ARCHITECTURE.md](./MESSAGING_ARCHITECTURE.md) for technical details.

- [ ] Direct messaging (<5ms delivery)
- [ ] Group chats (up to 10,000+ members)
- [ ] Project-based conversations
- [ ] Real-time message delivery via Phoenix Channels
- [ ] Read receipts (individual for small groups, aggregated for large)
- [ ] Typing indicators via Phoenix Presence
- [ ] Large file sharing (up to 10GB)
- [ ] Image sharing with thumbnails
- [ ] Message search (full-text)
- [ ] Message reactions
- [ ] Push notifications (FCM/APNs)
- [ ] Offline message queue with sync on reconnect
- [ ] Message editing and deletion
- [ ] Reply threading

### File Management

- [ ] Chunked file uploads (10MB chunks)
- [ ] Resumable uploads (track progress, resume from interruption)
- [ ] Large file support (2GB - 10GB)
- [ ] Content-based deduplication (SHA-256)
- [ ] Virus scanning integration
- [ ] Automatic thumbnail generation
- [ ] Signed URL downloads (time-limited, secure)
- [ ] CDN delivery for fast global access
- [ ] Virtual folder organization
- [ ] Files appear in multiple locations (project, chat, portal)
- [ ] File search across all user files
- [ ] File sharing with permissions
- [ ] Share link generation with expiry
- [ ] Storage lifecycle management (Hot → Nearline → Coldline)
- [ ] Permanent storage (Telegram model, not WhatsApp)

### Calendar

- [ ] Multiple views (day, week, month, year)
- [ ] Event creation
- [ ] Event editing
- [ ] Recurring events
- [ ] Google Calendar integration (two-way sync)
- [ ] Project/task deadline integration
- [ ] Meeting scheduling
- [ ] Calendar sharing
- [ ] Availability management
- [ ] Timezone support

### Video Meetings

- [ ] Meeting scheduling
- [ ] Google Meet integration
- [ ] Automatic invitation notifications
- [ ] Join meeting from dashboard
- [ ] Pre-authenticated access
- [ ] Meeting reminders
- [ ] Meeting notes
- [ ] Meeting recordings (future)

### Sites & Surveys

- [ ] Site creation
- [ ] Location management
- [ ] Google Maps integration
- [ ] Google Earth integration
- [ ] Coordinate storage
- [ ] Site documentation
- [ ] Survey creation
- [ ] Survey reports
- [ ] Photo/video documentation
- [ ] Site visit scheduling

### Payments & Finance

- [ ] Budget management
- [ ] Income tracking
- [ ] Expense tracking
- [ ] Financial reports
- [ ] Expense overview charts
- [ ] Invoice generation
- [ ] Payment reminders
- [ ] Multi-currency support
- [ ] Export reports (PDF, Excel)

### Dashboard

- [ ] Personalized dashboard
- [ ] Task widget (Today, Tomorrow tabs)
- [ ] Projects overview (donut chart)
- [ ] Calendar widget
- [ ] Floor plans quick access
- [ ] Expenses overview chart
- [ ] Recent projects grid
- [ ] Notifications panel
- [ ] Quick actions
- [ ] Customizable widgets

### Teams

- [ ] Team creation
- [ ] Team member management
- [ ] Team assignments
- [ ] Team chat
- [ ] Team performance metrics

### Clients

- [ ] Client management
- [ ] Client profiles
- [ ] Client project history
- [ ] Client communication
- [ ] Client portal (future)

### Settings

- [ ] Profile settings
- [ ] Account settings
- [ ] Notification settings
- [ ] Privacy settings
- [ ] Category form customization
- [ ] Theme preferences
- [ ] Language preferences
- [ ] Integration settings
- [ ] Security settings

### AI Features

- [ ] Intelligent Kanban generation from project structure
- [ ] Smart scheduling suggestions
- [ ] Budget optimization recommendations
- [ ] Risk prediction
- [ ] Progress forecasting
- [ ] Auto-categorization
- [ ] Smart search

---

## Pages & Screens

### Public Pages

| Page | Route | Description |
|------|-------|-------------|
| Landing Page | `/` | Product introduction with login/signup CTAs |
| Login | `/login` | Sign in form with Google OAuth |
| Sign Up | `/signup` | Registration form with password strength |
| Forgot Password | `/forgot-password` | Password reset request |
| Reset Password | `/reset-password/:token` | Password reset form |

### Authenticated Pages

| Page | Route | Description |
|------|-------|-------------|
| Profile Setup | `/profile/setup` | Initial profile completion |
| Dashboard | `/dashboard` | Main dashboard with widgets |
| Projects | `/projects` | Project list/grid/kanban views |
| Project Detail | `/projects/:id` | Single project details |
| Project Create | `/projects/new` | Project creation form |
| Contracts | `/contracts` | Contract management |
| Contract Detail | `/contracts/:id` | Single contract workflow |
| Sites | `/sites` | Site management |
| Site Detail | `/sites/:id` | Single site with map |
| Surveys | `/surveys` | Survey management |
| Survey Detail | `/surveys/:id` | Survey details & reports |
| Calendar | `/calendar` | Calendar views |
| Payments | `/payments` | Financial overview |
| Messages | `/messages` | Messaging interface |
| Messages Thread | `/messages/:conversationId` | Single conversation |
| Teams | `/teams` | Team management |
| Team Detail | `/teams/:id` | Single team |
| Clients | `/clients` | Client management |
| Client Detail | `/clients/:id` | Single client |
| Settings | `/settings` | Settings hub |
| Settings Profile | `/settings/profile` | Profile settings |
| Settings Company | `/settings/company` | Company settings |
| Settings Notifications | `/settings/notifications` | Notification preferences |
| Settings Categories | `/settings/categories` | Category form customization |
| Files | `/files` | File portal / browser |
| File Detail | `/files/:id` | Single file preview & details |
| Shared Files | `/files/shared` | Files shared with user |

---

## User Flows

### Registration Flow

```
Landing Page → Sign Up → Email Verification → Profile Setup → Dashboard
                  │
                  └→ Google OAuth → Profile Setup → Dashboard
```

### Corporate Onboarding Flow

```
Profile Setup → Select Company → Request Approval → Admin Notification
                                          │
                                          ▼
                                 Admin Approves → Employee Added → Dashboard
```

### Project Creation Flow

```
Dashboard → New Project → Select Category → Dynamic Form → Add Milestones 
    │                                                           │
    ▼                                                           ▼
Projects Page ←────────────────────────────────────── Project Created
```

### Multi-Party Collaboration Flow

```
Project/Task → Delegate → Create Proposal → Send to Party B
                                                    │
                                                    ▼
                               Party B Reviews → Accept/Reject
                                                    │
                                     ┌──────────────┴──────────────┐
                                     ▼                              ▼
                               Sign Agreement                   Decline
                                     │
                                     ▼
                               Exchange Info
                                     │
                                     ▼
                               Sign NDA
                                     │
                                     ▼
                            Contract Active → Work Begins
```

### Meeting Scheduling Flow

```
Dashboard → Schedule Meeting → Select Participants → Send Invites
                                                          │
                                      ┌────────────────────┤
                                      ▼                    ▼
                              Participant A         Participant B
                              Accepts               Accepts
                                      │                    │
                                      └────────┬───────────┘
                                               ▼
                                    All Accepted → Meeting Confirmed
                                               │
                                               ▼
                                    Google Meet Link Generated
                                               │
                                               ▼
                                    Join Button on Dashboard
```

---

## Third-Party Integrations

### Google Cloud Platform Services

| Service | Purpose |
|---------|---------|
| **Cloud SQL** | PostgreSQL database hosting |
| **Cloud Storage** | File storage with lifecycle management (Hot/Nearline/Coldline) |
| **Cloud Run** | Container hosting for API microservices |
| **GKE (Kubernetes)** | Hosting for Phoenix messaging cluster |
| **Cloud Functions** | Serverless (thumbnails, virus scanning, notifications) |
| **Cloud Scheduler** | Scheduled jobs (reminders, cleanups, lifecycle transitions) |
| **Memorystore (Redis)** | Caching, sessions, presence data |
| **Cloud CDN** | Global file delivery with signed URLs |
| **Identity Platform** | Authentication management |

### Messaging Infrastructure

| Service | Purpose |
|---------|---------|
| **NATS Cluster** | Ultra-fast message broker (<1ms latency) |
| **NATS JetStream** | Persistent messaging for large group fan-out |
| **Phoenix/Elixir** | WebSocket handling (2M+ connections/server) |
| **Phoenix Presence** | Online status, typing indicators |

### Google API Integrations

| API | Purpose |
|-----|---------|
| **Google Maps API** | Location services, address autocomplete |
| **Google Earth API** | 3D site visualization |
| **Google Calendar API** | Calendar synchronization |
| **Google Meet API** | Video meeting integration |
| **Google OAuth** | Social login |

### Other Integrations (Future)

| Service | Purpose |
|---------|---------|
| **SendGrid / Postmark** | Transactional emails |
| **Twilio** | SMS notifications |
| **Stripe** | Payment processing |
| **DocuSign** | Digital signatures |
| **Slack** | Workspace notifications |

---

## Security Requirements

### Authentication Security

- Bcrypt password hashing (cost factor 12+)
- JWT with short expiration (15 min access, 7 day refresh)
- Secure HTTP-only cookies for tokens
- Rate limiting on auth endpoints
- Account lockout after failed attempts
- Secure password reset tokens

### Data Security

- Data encryption at rest (AES-256)
- TLS 1.3 for data in transit
- Database connection encryption
- Secure file upload validation
- XSS prevention
- CSRF protection
- SQL injection prevention (parameterized queries)

### Access Control

- Role-based access control (RBAC)
- Project-level permissions
- Company-level permissions
- API endpoint authorization
- Resource ownership validation

### Compliance

- GDPR data handling
- Data export capability
- Account deletion with data removal
- Audit logging
- Privacy policy enforcement

---

## Project Milestones

### Phase 1: Foundation

- [ ] Project setup & architecture
- [ ] Database schema design
- [ ] Authentication system
- [ ] User registration & login
- [ ] Profile management
- [ ] Basic UI components

### Phase 2: Core Features

- [ ] Company management
- [ ] Project CRUD
- [ ] Milestone management
- [ ] Task management
- [ ] Basic dashboard

### Phase 3: Collaboration & Messaging

- [ ] Multi-party workflow
- [ ] Contract management
- [ ] Phoenix/Elixir messaging service setup
- [ ] NATS cluster deployment
- [ ] Real-time messaging (direct & group)
- [ ] File management service
- [ ] Chunked upload system
- [ ] Notification system

### Phase 4: Advanced Features

- [ ] Calendar integration
- [ ] Video meeting integration
- [ ] Payment/finance module
- [ ] Site & survey management

### Phase 5: Polish & AI

- [ ] AI-powered features
- [ ] Kanban auto-generation
- [ ] Advanced analytics
- [ ] Performance optimization
- [ ] Mobile responsiveness

### Phase 6: Launch Preparation

- [ ] Security audit
- [ ] Performance testing
- [ ] Documentation
- [ ] User testing
- [ ] Production deployment

---

## Appendix

### Project Category Form Fields

#### Software Development
- Repository URL
- Tech stack
- Environment details
- Deployment target

#### Construction
- Site location (address)
- Site coordinates (lat/long)
- Carpet area (sq ft/m)
- Plot area
- Number of floors
- Construction type

#### Site Survey
- Survey type
- Site coordinates
- Survey area
- Required equipment
- Team size needed

#### Interior Design
- Property type
- Total area
- Number of rooms
- Style preference
- Budget range

#### Floor Plan
- Property type
- Plot dimensions
- Number of floors
- Room requirements
- Compliance requirements

### Password Requirements

```
Minimum Length: 10 characters
Required Characters:
  - At least 1 lowercase letter (a-z)
  - At least 1 uppercase letter (A-Z)
  - At least 1 number (0-9)
  - At least 1 special character (!@#$%^&*...)
```

### Password Strength Levels

| Level | Criteria | Color |
|-------|----------|-------|
| Weak | < 3 requirements | Red |
| Fair | 3 requirements | Orange |
| Good | 4 requirements | Yellow |
| Strong | All requirements + 12+ chars | Green |

---

## References

### Design Assets

- Logo: `Designs/Logo.svg`
- UI Background: `Designs/Ipad UI BG.svg`
- Google Sign-in: `Designs/web_neutral_rd_ctn.svg`

### Screenshots

- Dashboard: `assets/User_Dashboard.png`
- Sign Up Page: `assets/Sign_up_page.png`
- Login Page: `assets/Login_Page.png`
- Profile Edit: `assets/profile_Edit_page.png`

---

## Related Documentation

| Document | Description |
|----------|-------------|
| [MESSAGING_ARCHITECTURE.md](./MESSAGING_ARCHITECTURE.md) | Detailed messaging system architecture (Phoenix + NATS), file management system, chunked uploads, group chat implementation, database schemas, API specifications, and deployment guide |
| [RBAC_PERMISSIONS.md](./RBAC_PERMISSIONS.md) | Role-Based Access Control (RBAC) documentation with complete permission matrix for Owner, Admin, Manager, and Member roles across all platform entities |
| [GCP_CLOUD_SQL_SETUP.md](./GCP_CLOUD_SQL_SETUP.md) | Complete tutorial for setting up Google Cloud SQL, including service accounts, IAM permissions, network configuration, security best practices, and application integration |

---

*Document Version: 1.1*  
*Last Updated: February 3, 2026*  
*Author: RadioDesignz Team*
