# RadioDesignz - Role-Based Access Control (RBAC) & Permissions

> **Hierarchy, Roles, and Permission Matrix**  
> *Comprehensive guide for access control across the platform*

---

## Table of Contents

1. [Overview](#overview)
2. [Organizational Hierarchy](#organizational-hierarchy)
3. [Role Definitions](#role-definitions)
4. [Entity Hierarchy](#entity-hierarchy)
5. [Permission Matrix](#permission-matrix)
6. [Detailed Permission Charts](#detailed-permission-charts)
7. [Access Control Rules](#access-control-rules)
8. [Implementation Guidelines](#implementation-guidelines)
9. [Database Schema for RBAC](#database-schema-for-rbac)

---

## Overview

RadioDesignz implements a hierarchical Role-Based Access Control (RBAC) system that governs who can see, create, edit, and delete resources across the platform.

### Key Principles

| Principle | Description |
|-----------|-------------|
| **Least Privilege** | Users only have access to what they need for their role |
| **Hierarchical Inheritance** | Higher roles inherit lower role permissions |
| **Scope-Based Access** | Access is scoped to assigned projects/tasks only |
| **Privacy Protection** | Personal chats and confidential data are always private |
| **Audit Trail** | All actions are logged for accountability |

---

## Organizational Hierarchy

### Company-Level Roles

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         COMPANY HIERARCHY                                │
└─────────────────────────────────────────────────────────────────────────┘

                              ┌─────────────┐
                              │    OWNER    │
                              │  (Founder)  │
                              └──────┬──────┘
                                     │
                    ┌────────────────┼────────────────┐
                    │                │                │
              ┌─────▼─────┐    ┌─────▼─────┐    ┌─────▼─────┐
              │   ADMIN   │    │   ADMIN   │    │   ADMIN   │
              │ (Co-owner)│    │   (CTO)   │    │   (CFO)   │
              └─────┬─────┘    └─────┬─────┘    └─────┬─────┘
                    │                │                │
              ┌─────▼─────┐    ┌─────▼─────┐    ┌─────▼─────┐
              │  MANAGER  │    │  MANAGER  │    │  MANAGER  │
              │ (PM Lead) │    │(Tech Lead)│    │(Fin Lead) │
              └─────┬─────┘    └─────┬─────┘    └─────┬─────┘
                    │                │                │
         ┌──────────┴──────────┐    │         ┌──────┴──────┐
         ▼                     ▼    ▼         ▼             ▼
    ┌─────────┐          ┌─────────┐    ┌─────────┐   ┌─────────┐
    │ MEMBER  │          │ MEMBER  │    │ MEMBER  │   │ MEMBER  │
    │(Employee│          │(Employee│    │(Employee│   │(Employee│
    └─────────┘          └─────────┘    └─────────┘   └─────────┘
```

### Project-Level Roles

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         PROJECT HIERARCHY                                │
└─────────────────────────────────────────────────────────────────────────┘

                         ┌──────────────────┐
                         │  PROJECT OWNER   │
                         │  (Creator/Admin) │
                         └────────┬─────────┘
                                  │
                   ┌──────────────┼──────────────┐
                   │              │              │
            ┌──────▼──────┐ ┌─────▼─────┐ ┌─────▼─────┐
            │   PROJECT   │ │  PROJECT  │ │  PROJECT  │
            │   MANAGER   │ │  MANAGER  │ │  MANAGER  │
            │(Milestone 1)│ │(Milestone 2│ │(Milestone 3│
            └──────┬──────┘ └─────┬─────┘ └─────┬─────┘
                   │              │              │
         ┌─────────┼─────────┐    │              │
         ▼         ▼         ▼    ▼              ▼
    ┌─────────┐┌─────────┐┌─────────┐       ┌─────────┐
    │  TEAM   ││  TEAM   ││  TEAM   │       │  TEAM   │
    │ MEMBER  ││ MEMBER  ││ MEMBER  │       │ MEMBER  │
    │(Task 1) ││(Task 2) ││(Task 3) │       │(Task N) │
    └─────────┘└─────────┘└─────────┘       └─────────┘
```

---

## Role Definitions

### Company Roles

| Role | Code | Description | Typical Title |
|------|------|-------------|---------------|
| **Owner** | `owner` | Highest authority in company, full control over everything | CEO, Founder |
| **Admin** | `admin` | Almost full control, can manage most company settings | CTO, CFO, Co-founder |
| **Manager** | `manager` | Can manage assigned teams and projects | Project Manager, Team Lead |
| **Member** | `member` | Regular employee with limited access | Employee, Staff |

### Project Roles

| Role | Code | Description | Permissions Level |
|------|------|-------------|-------------------|
| **Project Owner** | `project_owner` | Creator or assigned owner of project | Full control |
| **Project Manager** | `project_manager` | Manages milestones, tasks, and team | Create, Edit, Assign |
| **Team Member** | `team_member` | Assigned to specific tasks | View, Update own tasks |
| **Viewer** | `viewer` | Read-only access (e.g., clients) | View only |

### Task Roles

| Role | Code | Description |
|------|------|-------------|
| **Task Creator** | `task_creator` | Person who created the task |
| **Task Manager** | `task_manager` | Assigned to manage the task |
| **Task Assignee** | `task_assignee` | Assigned to complete the task |

---

## Entity Hierarchy

Understanding the relationship between entities is crucial for permissions:

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         ENTITY HIERARCHY                                 │
└─────────────────────────────────────────────────────────────────────────┘

COMPANY (Top Level)
    │
    ├── MEMBERS (Users in company)
    │
    └── PROJECTS
            │
            ├── Project Settings
            ├── Project Documents
            ├── Project Budget
            │
            └── MILESTONES
                    │
                    ├── Milestone Budget
                    ├── Milestone Documents
                    │
                    └── TASKS
                            │
                            ├── Task Assignees
                            ├── Task Comments
                            ├── Task Attachments
                            │
                            └── SUBTASKS
                                    │
                                    ├── Subtask Assignees
                                    ├── Subtask Comments
                                    └── Subtask Attachments
```

### Entity Definitions

| Entity | Parent | Description |
|--------|--------|-------------|
| **Company** | None | Top-level organization |
| **Project** | Company | Main work unit with budget, timeline |
| **Milestone** | Project | Major phase/section of project |
| **Task** | Milestone | Actionable work item |
| **Subtask** | Task | Granular work item under task |

---

## Permission Matrix

### Legend

| Symbol | Meaning |
|--------|---------|
| ✅ | Full Access (Create, Read, Update, Delete) |
| 📝 | Can Create and Edit |
| 👁️ | View Only (Read) |
| 🔒 | No Access |
| ⚡ | Own items only |
| 🎯 | Assigned items only |

---

### Company-Level Permissions

| Action | Owner | Admin | Manager | Member |
|--------|-------|-------|---------|--------|
| **Company Settings** |
| View company details | ✅ | ✅ | 👁️ | 👁️ |
| Edit company profile | ✅ | ✅ | 🔒 | 🔒 |
| Delete company | ✅ | 🔒 | 🔒 | 🔒 |
| View billing/subscription | ✅ | ✅ | 🔒 | 🔒 |
| Manage billing | ✅ | ✅ | 🔒 | 🔒 |
| **Member Management** |
| View all members | ✅ | ✅ | ✅ | 👁️ |
| Invite new members | ✅ | ✅ | 📝 | 🔒 |
| Approve member requests | ✅ | ✅ | 🔒 | 🔒 |
| Remove members | ✅ | ✅ | 🔒 | 🔒 |
| Change member roles | ✅ | ✅ | 🔒 | 🔒 |
| Assign to projects | ✅ | ✅ | 📝 | 🔒 |
| **Departments** |
| Create departments | ✅ | ✅ | 🔒 | 🔒 |
| Edit departments | ✅ | ✅ | 🔒 | 🔒 |
| Assign to departments | ✅ | ✅ | 📝 | 🔒 |

---

### Project-Level Permissions

| Action | Owner | Admin | Project Manager | Team Member | Viewer |
|--------|-------|-------|-----------------|-------------|--------|
| **Project CRUD** |
| Create project | ✅ | ✅ | ✅ | 🔒 | 🔒 |
| View project (assigned) | ✅ | ✅ | ✅ | 🎯 | 🎯 |
| View ALL projects | ✅ | ✅ | 🔒 | 🔒 | 🔒 |
| Edit project details | ✅ | ✅ | ✅ | 🔒 | 🔒 |
| Delete project | ✅ | ✅ | 🔒 | 🔒 | 🔒 |
| Archive project | ✅ | ✅ | ✅ | 🔒 | 🔒 |
| **Project Settings** |
| Change project status | ✅ | ✅ | ✅ | 🔒 | 🔒 |
| Set project priority | ✅ | ✅ | ✅ | 🔒 | 🔒 |
| Edit project budget | ✅ | ✅ | ✅ | 🔒 | 🔒 |
| View project budget | ✅ | ✅ | ✅ | 👁️ | 👁️ |
| Edit project timeline | ✅ | ✅ | ✅ | 🔒 | 🔒 |
| **Project Members** |
| Add members to project | ✅ | ✅ | ✅ | 🔒 | 🔒 |
| Remove members from project | ✅ | ✅ | ✅ | 🔒 | 🔒 |
| Assign project managers | ✅ | ✅ | 🔒 | 🔒 | 🔒 |
| View project members | ✅ | ✅ | ✅ | 👁️ | 👁️ |
| **Project Files** |
| Upload files | ✅ | ✅ | ✅ | ✅ | 🔒 |
| View all files | ✅ | ✅ | ✅ | 🎯 | 🎯 |
| Download files | ✅ | ✅ | ✅ | 🎯 | 🎯 |
| Delete files | ✅ | ✅ | ✅ | ⚡ | 🔒 |

---

### Milestone-Level Permissions

| Action | Owner | Admin | Project Manager | Team Member | Viewer |
|--------|-------|-------|-----------------|-------------|--------|
| **Milestone CRUD** |
| Create milestone | ✅ | ✅ | ✅ | 🔒 | 🔒 |
| View milestone | ✅ | ✅ | ✅ | 🎯 | 🎯 |
| Edit milestone | ✅ | ✅ | ✅ | 🔒 | 🔒 |
| Delete milestone | ✅ | ✅ | ✅ | 🔒 | 🔒 |
| Reorder milestones | ✅ | ✅ | ✅ | 🔒 | 🔒 |
| **Milestone Settings** |
| Set milestone budget | ✅ | ✅ | ✅ | 🔒 | 🔒 |
| View milestone budget | ✅ | ✅ | ✅ | 👁️ | 👁️ |
| Change milestone status | ✅ | ✅ | ✅ | 🔒 | 🔒 |
| Edit milestone timeline | ✅ | ✅ | ✅ | 🔒 | 🔒 |
| **Milestone Assignment** |
| Assign manager to milestone | ✅ | ✅ | 🔒 | 🔒 | 🔒 |
| Delegate milestone (outsource) | ✅ | ✅ | ✅ | 🔒 | 🔒 |

---

### Task-Level Permissions

| Action | Owner | Admin | Project Manager | Task Manager | Task Assignee | Viewer |
|--------|-------|-------|-----------------|--------------|---------------|--------|
| **Task CRUD** |
| Create task | ✅ | ✅ | ✅ | ✅ | 🔒 | 🔒 |
| View task (assigned) | ✅ | ✅ | ✅ | ✅ | 🎯 | 🎯 |
| View ALL tasks in project | ✅ | ✅ | ✅ | 🔒 | 🔒 | 🔒 |
| Edit task | ✅ | ✅ | ✅ | ✅ | 🔒 | 🔒 |
| Delete task | ✅ | ✅ | ✅ | ✅ | 🔒 | 🔒 |
| **Task Status** |
| Change task status | ✅ | ✅ | ✅ | ✅ | ⚡ | 🔒 |
| Mark task complete | ✅ | ✅ | ✅ | ✅ | ⚡ | 🔒 |
| Set task priority | ✅ | ✅ | ✅ | ✅ | 🔒 | 🔒 |
| **Task Assignment** |
| Assign task manager | ✅ | ✅ | ✅ | 🔒 | 🔒 | 🔒 |
| Assign employees to task | ✅ | ✅ | ✅ | ✅ | 🔒 | 🔒 |
| Reassign task | ✅ | ✅ | ✅ | ✅ | 🔒 | 🔒 |
| Unassign from task | ✅ | ✅ | ✅ | ✅ | 🔒 | 🔒 |
| **Task Timeline** |
| Set due date | ✅ | ✅ | ✅ | ✅ | 🔒 | 🔒 |
| Edit due date | ✅ | ✅ | ✅ | ✅ | 🔒 | 🔒 |
| **Task Updates** |
| Post task update | ✅ | ✅ | ✅ | ✅ | ✅ | 🔒 |
| View task updates | ✅ | ✅ | ✅ | ✅ | 🎯 | 🎯 |
| Edit own update | ✅ | ✅ | ✅ | ✅ | ⚡ | 🔒 |
| Delete any update | ✅ | ✅ | ✅ | ✅ | 🔒 | 🔒 |
| **Task Comments** |
| Add comment | ✅ | ✅ | ✅ | ✅ | ✅ | 🔒 |
| View comments | ✅ | ✅ | ✅ | ✅ | 🎯 | 🎯 |
| Edit own comment | ✅ | ✅ | ✅ | ✅ | ⚡ | 🔒 |
| Delete any comment | ✅ | ✅ | ✅ | ✅ | 🔒 | 🔒 |
| **Task Attachments** |
| Upload attachment | ✅ | ✅ | ✅ | ✅ | ✅ | 🔒 |
| View attachments | ✅ | ✅ | ✅ | ✅ | 🎯 | 🎯 |
| Download attachments | ✅ | ✅ | ✅ | ✅ | 🎯 | 🎯 |
| Delete own attachment | ✅ | ✅ | ✅ | ✅ | ⚡ | 🔒 |
| Delete any attachment | ✅ | ✅ | ✅ | ✅ | 🔒 | 🔒 |

---

### Subtask-Level Permissions

| Action | Owner | Admin | Project Manager | Task Manager | Subtask Assignee | Viewer |
|--------|-------|-------|-----------------|--------------|------------------|--------|
| **Subtask CRUD** |
| Create subtask | ✅ | ✅ | ✅ | ✅ | 🔒 | 🔒 |
| View subtask | ✅ | ✅ | ✅ | ✅ | 🎯 | 🎯 |
| Edit subtask | ✅ | ✅ | ✅ | ✅ | 🔒 | 🔒 |
| Delete subtask | ✅ | ✅ | ✅ | ✅ | 🔒 | 🔒 |
| **Subtask Status** |
| Change subtask status | ✅ | ✅ | ✅ | ✅ | ⚡ | 🔒 |
| Mark subtask complete | ✅ | ✅ | ✅ | ✅ | ⚡ | 🔒 |
| **Subtask Assignment** |
| Assign to subtask | ✅ | ✅ | ✅ | ✅ | 🔒 | 🔒 |
| **Subtask Updates** |
| Post update | ✅ | ✅ | ✅ | ✅ | ✅ | 🔒 |
| Upload files | ✅ | ✅ | ✅ | ✅ | ✅ | 🔒 |

---

### Communication Permissions

| Action | Owner | Admin | Manager | Member |
|--------|-------|-------|---------|--------|
| **Direct Messages** |
| Send DM to anyone | ✅ | ✅ | ✅ | ✅ |
| View own DMs | ✅ | ✅ | ✅ | ✅ |
| View others' DMs | 🔒 | 🔒 | 🔒 | 🔒 |
| **Group Chats** |
| Create group chat | ✅ | ✅ | ✅ | ✅ |
| View group (member of) | ✅ | ✅ | ✅ | ✅ |
| Add members to group | ✅ | ✅ | ✅ | ⚡ |
| Remove members from group | ✅ | ✅ | ⚡ | 🔒 |
| **Project Chats** |
| View project chat | ✅ | ✅ | 🎯 | 🎯 |
| Send in project chat | ✅ | ✅ | 🎯 | 🎯 |

> **Privacy Rule**: Personal direct messages are ALWAYS private. Even Owners cannot access personal DMs between employees.

---

### Finance/Budget Permissions

| Action | Owner | Admin | Project Manager | Team Member |
|--------|-------|-------|-----------------|-------------|
| **Company Finance** |
| View company financials | ✅ | ✅ | 🔒 | 🔒 |
| Manage company budget | ✅ | ✅ | 🔒 | 🔒 |
| View all project budgets | ✅ | ✅ | 🔒 | 🔒 |
| **Project Finance** |
| Set project budget | ✅ | ✅ | ✅ | 🔒 |
| View project budget | ✅ | ✅ | ✅ | 👁️ |
| Allocate to milestones | ✅ | ✅ | ✅ | 🔒 |
| Record expenses | ✅ | ✅ | ✅ | ✅ |
| Approve expenses | ✅ | ✅ | ✅ | 🔒 |
| **Invoicing** |
| Create invoice | ✅ | ✅ | ✅ | 🔒 |
| Send invoice | ✅ | ✅ | ✅ | 🔒 |
| View invoices | ✅ | ✅ | ✅ | 🔒 |

---

### Contract Permissions

| Action | Owner | Admin | Project Manager | Team Member |
|--------|-------|-------|-----------------|-------------|
| **Contract Management** |
| Create contract/proposal | ✅ | ✅ | ✅ | 🔒 |
| View contracts | ✅ | ✅ | 🎯 | 🔒 |
| Edit draft contracts | ✅ | ✅ | ✅ | 🔒 |
| Send proposal | ✅ | ✅ | ✅ | 🔒 |
| Accept/Reject proposal | ✅ | ✅ | 🔒 | 🔒 |
| Sign agreement | ✅ | ✅ | 🔒 | 🔒 |
| Upload contract documents | ✅ | ✅ | ✅ | 🔒 |

---

### Calendar & Meetings Permissions

| Action | Owner | Admin | Manager | Member |
|--------|-------|-------|---------|--------|
| **Personal Calendar** |
| View own calendar | ✅ | ✅ | ✅ | ✅ |
| Create personal events | ✅ | ✅ | ✅ | ✅ |
| **Team Calendar** |
| View team availability | ✅ | ✅ | ✅ | 🔒 |
| View others' calendars | ✅ | ✅ | 🎯 | 🔒 |
| **Meetings** |
| Schedule meeting | ✅ | ✅ | ✅ | ✅ |
| Invite to meeting | ✅ | ✅ | ✅ | ✅ |
| View meeting details | ✅ | ✅ | 🎯 | 🎯 |
| Cancel meeting | ✅ | ✅ | ⚡ | ⚡ |

---

### Settings Permissions

| Action | Owner | Admin | Manager | Member |
|--------|-------|-------|---------|--------|
| **Personal Settings** |
| Edit own profile | ✅ | ✅ | ✅ | ✅ |
| Change own password | ✅ | ✅ | ✅ | ✅ |
| Notification preferences | ✅ | ✅ | ✅ | ✅ |
| **Company Settings** |
| Edit company profile | ✅ | ✅ | 🔒 | 🔒 |
| Manage integrations | ✅ | ✅ | 🔒 | 🔒 |
| Customize project forms | ✅ | ✅ | 📝 | 🔒 |
| Manage roles/permissions | ✅ | ✅ | 🔒 | 🔒 |

---

## Detailed Permission Charts

### Complete Action List by Entity

#### User Actions

| # | Action | Description |
|---|--------|-------------|
| U1 | Register account | Create new user account |
| U2 | Login | Authenticate into platform |
| U3 | Logout | End session |
| U4 | Edit profile | Update personal information |
| U5 | Upload profile picture | Change avatar |
| U6 | Upload cover picture | Change cover photo |
| U7 | Change password | Update password |
| U8 | Enable 2FA | Set up two-factor auth |
| U9 | Delete account | Permanently delete account |
| U10 | View notification settings | Access notification preferences |
| U11 | Update notification settings | Modify notification preferences |

#### Company Actions

| # | Action | Description |
|---|--------|-------------|
| C1 | Register company | Create new company/firm |
| C2 | Edit company profile | Update company information |
| C3 | Upload company logo | Change company logo |
| C4 | View company members | See all employees |
| C5 | Invite member | Send invitation to join |
| C6 | Approve member request | Accept join request |
| C7 | Reject member request | Decline join request |
| C8 | Remove member | Remove from company |
| C9 | Change member role | Promote/demote member |
| C10 | Create department | Add new department |
| C11 | Edit department | Modify department |
| C12 | Delete department | Remove department |
| C13 | Assign to department | Add member to department |
| C14 | View company analytics | See company-wide stats |
| C15 | Manage billing | Handle subscription/payments |
| C16 | Delete company | Permanently delete company |

#### Project Actions

| # | Action | Description |
|---|--------|-------------|
| P1 | Create project | Start new project |
| P2 | View project | See project details |
| P3 | Edit project | Modify project info |
| P4 | Delete project | Remove project |
| P5 | Archive project | Move to archive |
| P6 | Restore project | Unarchive project |
| P7 | Set project status | Change active/hold/complete |
| P8 | Set project priority | Change priority level |
| P9 | Set project budget | Define total budget |
| P10 | Edit project budget | Modify budget |
| P11 | View project budget | See budget details |
| P12 | Set project timeline | Define start/end dates |
| P13 | Edit project timeline | Modify dates |
| P14 | Add project member | Invite to project |
| P15 | Remove project member | Remove from project |
| P16 | Assign project manager | Set PM for project |
| P17 | Change project owner | Transfer ownership |
| P18 | Upload project file | Add document |
| P19 | Download project file | Get document |
| P20 | Delete project file | Remove document |
| P21 | View project activity | See audit log |
| P22 | Export project data | Download project info |
| P23 | Duplicate project | Create copy |
| P24 | Share project (external) | Share with non-members |

#### Milestone Actions

| # | Action | Description |
|---|--------|-------------|
| M1 | Create milestone | Add new milestone |
| M2 | View milestone | See milestone details |
| M3 | Edit milestone | Modify milestone |
| M4 | Delete milestone | Remove milestone |
| M5 | Reorder milestones | Change sequence |
| M6 | Set milestone status | Change status |
| M7 | Set milestone budget | Define budget |
| M8 | Edit milestone budget | Modify budget |
| M9 | View milestone budget | See budget |
| M10 | Set milestone timeline | Define dates |
| M11 | Edit milestone timeline | Modify dates |
| M12 | Assign milestone manager | Set manager |
| M13 | Delegate milestone | Outsource to party |
| M14 | View milestone progress | See completion % |

#### Task Actions

| # | Action | Description |
|---|--------|-------------|
| T1 | Create task | Add new task |
| T2 | View task | See task details |
| T3 | Edit task | Modify task |
| T4 | Delete task | Remove task |
| T5 | Set task status | Change todo/progress/done |
| T6 | Set task priority | Change priority |
| T7 | Set task due date | Define deadline |
| T8 | Edit task due date | Modify deadline |
| T9 | Assign task manager | Set manager for task |
| T10 | Assign employee to task | Add assignee |
| T11 | Unassign from task | Remove assignee |
| T12 | Reassign task | Change assignee |
| T13 | Mark task complete | Set as done |
| T14 | Reopen task | Revert from complete |
| T15 | Add task comment | Post comment |
| T16 | Edit own comment | Modify own comment |
| T17 | Delete comment | Remove comment |
| T18 | Post task update | Submit progress update |
| T19 | Edit own update | Modify own update |
| T20 | Delete update | Remove update |
| T21 | Upload task attachment | Add file to task |
| T22 | Download task attachment | Get file |
| T23 | Delete task attachment | Remove file |
| T24 | View task activity | See task history |

#### Subtask Actions

| # | Action | Description |
|---|--------|-------------|
| S1 | Create subtask | Add subtask under task |
| S2 | View subtask | See subtask details |
| S3 | Edit subtask | Modify subtask |
| S4 | Delete subtask | Remove subtask |
| S5 | Set subtask status | Change status |
| S6 | Assign to subtask | Add assignee |
| S7 | Mark subtask complete | Set as done |
| S8 | Post subtask update | Submit update |
| S9 | Upload subtask file | Add attachment |

---

### Master Permission Matrix

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                           MASTER PERMISSION MATRIX                                      │
│                    (Company Owner = CO, Admin = A, Manager = MG, Member = ME)          │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

| Action Code | Action | CO | A | MG | ME | Notes |
|-------------|--------|-----|---|----|----|-------|
| **USER** |
| U1 | Register account | - | - | - | - | Public |
| U2 | Login | ✅ | ✅ | ✅ | ✅ | All |
| U3 | Logout | ✅ | ✅ | ✅ | ✅ | All |
| U4 | Edit profile | ✅ | ✅ | ✅ | ✅ | Own only |
| U5 | Upload profile picture | ✅ | ✅ | ✅ | ✅ | Own only |
| U6 | Upload cover picture | ✅ | ✅ | ✅ | ✅ | Own only |
| U7 | Change password | ✅ | ✅ | ✅ | ✅ | Own only |
| U8 | Enable 2FA | ✅ | ✅ | ✅ | ✅ | Own only |
| U9 | Delete account | ✅ | ✅ | ✅ | ✅ | Own only |
| **COMPANY** |
| C1 | Register company | ✅ | - | - | - | Creator becomes Owner |
| C2 | Edit company profile | ✅ | ✅ | ❌ | ❌ | |
| C3 | Upload company logo | ✅ | ✅ | ❌ | ❌ | |
| C4 | View company members | ✅ | ✅ | ✅ | 👁️ | Member sees basic |
| C5 | Invite member | ✅ | ✅ | ✅ | ❌ | Manager limited |
| C6 | Approve member request | ✅ | ✅ | ❌ | ❌ | |
| C7 | Reject member request | ✅ | ✅ | ❌ | ❌ | |
| C8 | Remove member | ✅ | ✅ | ❌ | ❌ | |
| C9 | Change member role | ✅ | ✅ | ❌ | ❌ | Owner can change Admin |
| C10 | Create department | ✅ | ✅ | ❌ | ❌ | |
| C11 | Edit department | ✅ | ✅ | ❌ | ❌ | |
| C12 | Delete department | ✅ | ✅ | ❌ | ❌ | |
| C13 | Assign to department | ✅ | ✅ | ✅ | ❌ | Manager own dept |
| C14 | View company analytics | ✅ | ✅ | ❌ | ❌ | |
| C15 | Manage billing | ✅ | ✅ | ❌ | ❌ | |
| C16 | Delete company | ✅ | ❌ | ❌ | ❌ | Owner only |
| **PROJECT** |
| P1 | Create project | ✅ | ✅ | ✅ | ❌ | |
| P2 | View project | ✅ | ✅ | 🎯 | 🎯 | Assigned only |
| P3 | Edit project | ✅ | ✅ | 🎯 | ❌ | PM can edit |
| P4 | Delete project | ✅ | ✅ | ❌ | ❌ | |
| P5 | Archive project | ✅ | ✅ | 🎯 | ❌ | |
| P9 | Set project budget | ✅ | ✅ | 🎯 | ❌ | |
| P10 | Edit project budget | ✅ | ✅ | 🎯 | ❌ | |
| P11 | View project budget | ✅ | ✅ | 🎯 | 👁️ | Member read-only |
| P14 | Add project member | ✅ | ✅ | 🎯 | ❌ | |
| P15 | Remove project member | ✅ | ✅ | 🎯 | ❌ | |
| P16 | Assign project manager | ✅ | ✅ | ❌ | ❌ | |
| P18 | Upload project file | ✅ | ✅ | 🎯 | 🎯 | |
| P19 | Download project file | ✅ | ✅ | 🎯 | 🎯 | |
| P20 | Delete project file | ✅ | ✅ | 🎯 | ⚡ | Own files only |
| **MILESTONE** |
| M1 | Create milestone | ✅ | ✅ | 🎯 | ❌ | |
| M2 | View milestone | ✅ | ✅ | 🎯 | 🎯 | |
| M3 | Edit milestone | ✅ | ✅ | 🎯 | ❌ | |
| M4 | Delete milestone | ✅ | ✅ | 🎯 | ❌ | |
| M7 | Set milestone budget | ✅ | ✅ | 🎯 | ❌ | |
| M12 | Assign milestone manager | ✅ | ✅ | ❌ | ❌ | |
| M13 | Delegate milestone | ✅ | ✅ | 🎯 | ❌ | |
| **TASK** |
| T1 | Create task | ✅ | ✅ | 🎯 | ❌ | PM or Task Manager |
| T2 | View task | ✅ | ✅ | 🎯 | 🎯 | Assigned only |
| T3 | Edit task | ✅ | ✅ | 🎯 | ❌ | |
| T4 | Delete task | ✅ | ✅ | 🎯 | ❌ | |
| T5 | Set task status | ✅ | ✅ | 🎯 | ⚡ | Assignee own |
| T9 | Assign task manager | ✅ | ✅ | 🎯 | ❌ | |
| T10 | Assign employee to task | ✅ | ✅ | 🎯 | ❌ | Task manager can |
| T13 | Mark task complete | ✅ | ✅ | 🎯 | ⚡ | Assignee own |
| T15 | Add task comment | ✅ | ✅ | 🎯 | 🎯 | |
| T18 | Post task update | ✅ | ✅ | 🎯 | 🎯 | |
| T21 | Upload task attachment | ✅ | ✅ | 🎯 | 🎯 | |
| **SUBTASK** |
| S1 | Create subtask | ✅ | ✅ | 🎯 | ❌ | Task manager can |
| S2 | View subtask | ✅ | ✅ | 🎯 | 🎯 | |
| S3 | Edit subtask | ✅ | ✅ | 🎯 | ❌ | |
| S5 | Set subtask status | ✅ | ✅ | 🎯 | ⚡ | Assignee own |
| S6 | Assign to subtask | ✅ | ✅ | 🎯 | ❌ | |
| S7 | Mark subtask complete | ✅ | ✅ | 🎯 | ⚡ | |
| S8 | Post subtask update | ✅ | ✅ | 🎯 | 🎯 | |

---

## Access Control Rules

### Rule 1: Scope-Based Visibility

```
┌─────────────────────────────────────────────────────────────────────────┐
│ Users can ONLY see projects/tasks they are assigned to                  │
│ Exception: Owner and Admin see ALL company projects                     │
└─────────────────────────────────────────────────────────────────────────┘

Example:
─────────
Company "ABC Corp" has 3 projects:
• Project Alpha (Members: Alice, Bob)
• Project Beta (Members: Charlie, Bob)
• Project Gamma (Members: Alice, David)

What each person sees:
• Owner/Admin: Alpha, Beta, Gamma (all)
• Alice: Alpha, Gamma (assigned)
• Bob: Alpha, Beta (assigned)
• Charlie: Beta (assigned)
• David: Gamma (assigned)
```

### Rule 2: Hierarchical Inheritance

```
┌─────────────────────────────────────────────────────────────────────────┐
│ Project Manager can see/edit ALL tasks under their milestones           │
│ Task Manager can see/edit ALL subtasks under their tasks                │
│ Assignee can only see/update their assigned items                       │
└─────────────────────────────────────────────────────────────────────────┘

Example:
─────────
Project Alpha
└── Milestone 1 (Manager: Bob)
    ├── Task 1.1 (Manager: Charlie, Assignees: Alice, David)
    │   ├── Subtask 1.1.1 (Assignee: Alice)
    │   └── Subtask 1.1.2 (Assignee: David)
    └── Task 1.2 (Manager: Eve, Assignees: Frank)

Visibility:
• Owner/Admin: Everything
• Bob (Milestone Manager): Task 1.1, Task 1.2, all subtasks
• Charlie (Task Manager): Task 1.1, Subtask 1.1.1, Subtask 1.1.2
• Alice (Assignee): Subtask 1.1.1 only
• David (Assignee): Subtask 1.1.2 only
• Eve (Task Manager): Task 1.2 only
• Frank (Assignee): Task 1.2 only
```

### Rule 3: Privacy Protection

```
┌─────────────────────────────────────────────────────────────────────────┐
│ PROTECTED DATA (Never accessible by hierarchy):                         │
│ • Personal direct messages                                              │
│ • Private notes                                                         │
│ • Personal calendar events (unless shared)                              │
│ • Password and security settings                                        │
│ • Bank/payment details (except billing admin)                           │
└─────────────────────────────────────────────────────────────────────────┘
```

### Rule 4: Action-Based Context

```
┌─────────────────────────────────────────────────────────────────────────┐
│ Some permissions depend on context:                                     │
│                                                                         │
│ "Edit" permission for a Task Assignee:                                  │
│ • CAN: Update status of assigned task                                   │
│ • CAN: Post updates/comments                                            │
│ • CAN: Upload attachments                                               │
│ • CANNOT: Change due date                                               │
│ • CANNOT: Reassign to someone else                                      │
│ • CANNOT: Delete the task                                               │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Implementation Guidelines

### Permission Check Flow

```typescript
// Pseudocode for permission checking
async function checkPermission(
  userId: string,
  action: string,
  resourceType: string,
  resourceId: string
): Promise<boolean> {
  
  // 1. Get user's company role
  const companyRole = await getCompanyRole(userId);
  
  // 2. Owner/Admin have full access (except private data)
  if (companyRole === 'owner' || companyRole === 'admin') {
    if (isPrivateResource(resourceType)) {
      return isOwnResource(userId, resourceId);
    }
    return true;
  }
  
  // 3. Check project-level access
  const projectRole = await getProjectRole(userId, resourceId);
  if (!projectRole) {
    return false; // Not a member of this project
  }
  
  // 4. Check specific permission
  const permission = PERMISSION_MATRIX[resourceType][action][projectRole];
  
  // 5. Handle special cases
  if (permission === 'own_only') {
    return isOwnResource(userId, resourceId);
  }
  if (permission === 'assigned_only') {
    return isAssignedTo(userId, resourceId);
  }
  
  return permission === true;
}
```

### Database Queries with RBAC

```sql
-- Get projects visible to a user
SELECT p.* 
FROM projects p
WHERE 
  -- Owner/Admin see all company projects
  (EXISTS (
    SELECT 1 FROM company_members cm 
    WHERE cm.user_id = :userId 
    AND cm.company_id = p.company_id 
    AND cm.role IN ('owner', 'admin')
  ))
  OR
  -- Others see only assigned projects
  (EXISTS (
    SELECT 1 FROM project_members pm 
    WHERE pm.user_id = :userId 
    AND pm.project_id = p.id
  ));

-- Get tasks visible to a user within a project
SELECT t.* 
FROM tasks t
JOIN projects p ON t.project_id = p.id
WHERE t.project_id = :projectId
AND (
  -- Owner/Admin/Project Manager see all tasks
  (EXISTS (
    SELECT 1 FROM project_members pm 
    WHERE pm.user_id = :userId 
    AND pm.project_id = :projectId 
    AND pm.role IN ('owner', 'admin', 'project_manager')
  ))
  OR
  -- Task managers see their tasks
  (t.manager_id = :userId)
  OR
  -- Assignees see assigned tasks
  (EXISTS (
    SELECT 1 FROM task_assignments ta 
    WHERE ta.user_id = :userId 
    AND ta.task_id = t.id
  ))
);
```

---

## Database Schema for RBAC

### Roles and Permissions Tables

```sql
-- Company member roles
CREATE TABLE company_members (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id      UUID NOT NULL REFERENCES companies(id),
    user_id         UUID NOT NULL REFERENCES users(id),
    role            VARCHAR(20) NOT NULL DEFAULT 'member',
    -- 'owner', 'admin', 'manager', 'member'
    
    department_id   UUID REFERENCES departments(id),
    job_title       VARCHAR(100),
    
    status          VARCHAR(20) DEFAULT 'pending',
    -- 'pending', 'approved', 'rejected', 'removed'
    
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(company_id, user_id)
);

-- Project member roles
CREATE TABLE project_members (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id      UUID NOT NULL REFERENCES projects(id),
    user_id         UUID NOT NULL REFERENCES users(id),
    role            VARCHAR(30) NOT NULL DEFAULT 'team_member',
    -- 'project_owner', 'project_manager', 'team_member', 'viewer'
    
    added_by        UUID REFERENCES users(id),
    added_at        TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(project_id, user_id)
);

-- Milestone managers
CREATE TABLE milestone_managers (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    milestone_id    UUID NOT NULL REFERENCES milestones(id),
    user_id         UUID NOT NULL REFERENCES users(id),
    assigned_by     UUID REFERENCES users(id),
    assigned_at     TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(milestone_id, user_id)
);

-- Task assignments
CREATE TABLE task_assignments (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id         UUID NOT NULL REFERENCES tasks(id),
    user_id         UUID NOT NULL REFERENCES users(id),
    role            VARCHAR(20) NOT NULL DEFAULT 'assignee',
    -- 'manager', 'assignee'
    
    assigned_by     UUID REFERENCES users(id),
    assigned_at     TIMESTAMPTZ DEFAULT NOW(),
    status          VARCHAR(20) DEFAULT 'assigned',
    -- 'assigned', 'accepted', 'declined'
    
    UNIQUE(task_id, user_id)
);

-- Permission overrides (for special cases)
CREATE TABLE permission_overrides (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(id),
    resource_type   VARCHAR(50) NOT NULL,
    resource_id     UUID NOT NULL,
    permission      VARCHAR(50) NOT NULL,
    granted         BOOLEAN NOT NULL DEFAULT true,
    granted_by      UUID REFERENCES users(id),
    expires_at      TIMESTAMPTZ,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_company_members_user ON company_members(user_id);
CREATE INDEX idx_company_members_company ON company_members(company_id);
CREATE INDEX idx_project_members_user ON project_members(user_id);
CREATE INDEX idx_project_members_project ON project_members(project_id);
CREATE INDEX idx_task_assignments_user ON task_assignments(user_id);
CREATE INDEX idx_task_assignments_task ON task_assignments(task_id);
```

---

## Quick Reference Card

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    RBAC QUICK REFERENCE                                  │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  OWNER        → Full control, sees everything (except personal DMs)    │
│  ADMIN        → Almost full control, manages company settings          │
│  MANAGER      → Manages assigned teams, creates projects               │
│  MEMBER       → Works on assigned tasks only                           │
│                                                                         │
│  PROJECT OWNER    → Full control over project                          │
│  PROJECT MANAGER  → Manages milestones, tasks, team                    │
│  TASK MANAGER     → Manages specific task and subtasks                 │
│  TASK ASSIGNEE    → Updates own assigned task/subtask                  │
│                                                                         │
│  🎯 = Assigned items only                                               │
│  ⚡ = Own items only                                                    │
│  👁️ = View only                                                         │
│  🔒 = No access                                                         │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

*Document Version: 1.0*  
*Last Updated: February 3, 2026*  
*Author: RadioDesignz Team*
