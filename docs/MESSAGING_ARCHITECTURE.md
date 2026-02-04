# RadioDesignz - Messaging & File Management Architecture

> **Real-Time Communication & Large File Sharing System**  
> *Phoenix + NATS + Google Cloud Storage*

---

## Table of Contents

1. [Overview](#overview)
2. [Technology Stack](#technology-stack)
3. [Why Phoenix + NATS](#why-phoenix--nats)
4. [System Architecture](#system-architecture)
5. [Real-Time Messaging](#real-time-messaging)
6. [Group Chat Architecture](#group-chat-architecture)
7. [Large File Sharing](#large-file-sharing)
8. [File Management System](#file-management-system)
9. [Database Schema](#database-schema)
10. [API Specifications](#api-specifications)
11. [Cost Analysis](#cost-analysis)
12. [Deployment Guide](#deployment-guide)

---

## Overview

The RadioDesignz messaging system is designed to handle:

- **Real-time messaging** with sub-5ms delivery latency
- **Large file sharing** (2GB - 10GB) with permanent storage
- **Group chats** supporting up to 10,000+ members
- **File organization** with virtual folders and portal access
- **Fault tolerance** under sudden traffic spikes

### Key Design Principles

| Principle | Implementation |
|-----------|----------------|
| **Speed** | NATS messaging (<1ms broker latency) + Phoenix Channels |
| **Scale** | 2M+ connections per server via BEAM VM |
| **Reliability** | Supervision trees, automatic crash recovery |
| **Cost Efficiency** | Minimal infrastructure, storage lifecycle management |
| **Permanent Storage** | Files always re-downloadable (Telegram model, not WhatsApp) |

---

## Technology Stack

### Messaging Service

| Component | Technology | Purpose |
|-----------|------------|---------|
| **Runtime** | Elixir / BEAM VM | High concurrency, fault tolerance |
| **Framework** | Phoenix 1.7+ | WebSocket channels, real-time features |
| **Message Broker** | NATS + JetStream | Ultra-fast pub/sub, persistence |
| **Presence** | Phoenix Presence + Redis | Online status, typing indicators |
| **Database** | PostgreSQL | Message storage, metadata |
| **Cache** | Redis (Memorystore) | Sessions, rate limiting |

### File Management Service

| Component | Technology | Purpose |
|-----------|------------|---------|
| **Storage** | Google Cloud Storage | File storage (Hot/Nearline/Coldline) |
| **CDN** | Google Cloud CDN | Global file delivery |
| **Processing** | Cloud Functions | Thumbnails, virus scanning |
| **Streaming** | Resumable uploads | Large file handling |

### Why Not Node.js for Messaging?

| Aspect | Node.js | Elixir/Phoenix |
|--------|---------|----------------|
| Connections/Server | ~100,000 | ~2,000,000 |
| Memory per connection | ~10KB | ~2KB |
| Fault isolation | App crashes | Process crashes (isolated) |
| Back-pressure | Manual | Built-in |
| Cost for 1M users | ~$3,000/mo | ~$500/mo |

---

## Why Phoenix + NATS

### BEAM VM Advantages

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         BEAM VM (Erlang Runtime)                         │
│                    "Built for Telecom - 99.9999999% Uptime"             │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                    Lightweight Processes                         │   │
│  │  ─────────────────────────────────────────────────────────────  │   │
│  │  • Each user connection = 1 Erlang process (~2KB memory)        │   │
│  │  • 2 million processes on single server                         │   │
│  │  • Processes are isolated (crash doesn't affect others)         │   │
│  │  • Pre-emptive scheduling across all CPU cores                  │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                    Supervision Trees                             │   │
│  │  ─────────────────────────────────────────────────────────────  │   │
│  │  • Automatic restart of crashed processes (microseconds)        │   │
│  │  • Hierarchical fault isolation                                 │   │
│  │  • "Let it crash" philosophy - clean recovery                   │   │
│  │  • No cascading failures                                        │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                    Per-Process Garbage Collection                │   │
│  │  ─────────────────────────────────────────────────────────────  │   │
│  │  • No "stop the world" GC pauses                                │   │
│  │  • Each process has its own heap (~2KB)                         │   │
│  │  • GC happens independently per process                         │   │
│  │  • Consistent latency under load                                │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### NATS Performance

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           NATS Messaging                                 │
│                    "Neural System for Cloud Native"                     │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  Performance Metrics:                                                   │
│  ────────────────────                                                   │
│  • Throughput: 2,000,000+ messages/second                              │
│  • Latency (median): 0.15ms                                            │
│  • Latency (p99): 0.8ms                                                │
│  • Memory footprint: ~10MB for broker                                  │
│                                                                         │
│  Features:                                                              │
│  ─────────                                                              │
│  • Pure pub/sub (NATS Core)                                            │
│  • Persistent messaging (JetStream)                                    │
│  • Automatic reconnection                                              │
│  • Clustering with zero configuration                                  │
│  • Subject-based routing                                               │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### Companies Using BEAM/Elixir

| Company | Use Case | Scale |
|---------|----------|-------|
| **WhatsApp** | Messaging | 2B users, 100B msgs/day |
| **Discord** | Voice/Chat | 150M users, 6M concurrent |
| **Pinterest** | Notifications | 300M users |
| **Bleacher Report** | Live sports | 50M+ push/minute |
| **Riot Games** | Chat | 70M players |

---

## System Architecture

### Complete Messaging + File System

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                   RADIODESIGNZ MESSAGING + FILE ARCHITECTURE                  │
└──────────────────────────────────────────────────────────────────────────────┘

                              CLIENTS
                    (Web, iOS, Android, Desktop)
                                │
                    ┌───────────┴───────────┐
                    │                       │
              WebSocket              HTTPS (Files)
                    │                       │
                    ▼                       ▼
         ┌─────────────────┐     ┌─────────────────┐
         │  Load Balancer  │     │  Load Balancer  │
         │  (WebSocket)    │     │  (API)          │
         └────────┬────────┘     └────────┬────────┘
                  │                       │
    ┌─────────────┼─────────────┐        │
    ▼             ▼             ▼        │
┌────────┐   ┌────────┐   ┌────────┐    │
│Phoenix │   │Phoenix │   │Phoenix │    │
│Node 1  │   │Node 2  │   │Node N  │    │
│────────│   │────────│   │────────│    │
│2M conn │   │2M conn │   │2M conn │    │
│Channels│   │Channels│   │Channels│    │
│Presence│   │Presence│   │Presence│    │
└───┬────┘   └───┬────┘   └───┬────┘    │
    │            │            │          │
    └────────────┼────────────┘          │
                 │                       │
                 ▼                       ▼
    ┌─────────────────────┐   ┌─────────────────────┐
    │    NATS Cluster     │   │    Upload Service   │
    │  ─────────────────  │   │  ─────────────────  │
    │  • Core Pub/Sub     │   │  • Chunked uploads  │
    │  • JetStream        │   │  • Resumable        │
    │  • 2M+ msgs/sec     │   │  • Deduplication    │
    │  • <1ms latency     │   │  • Virus scanning   │
    └──────────┬──────────┘   └──────────┬──────────┘
               │                         │
    ┌──────────┴──────────┐             │
    ▼                     ▼             │
┌────────────┐    ┌────────────┐        │
│ Fan-out    │    │ Presence   │        │
│ Workers    │    │ Service    │        │
│ (groups)   │    │ (Redis)    │        │
└────────────┘    └────────────┘        │
                                        │
               ┌────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────────────┐
│                    GOOGLE CLOUD STORAGE                          │
│   ─────────────────────────────────────────────────────────────  │
│                                                                  │
│   ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│   │ Standard (Hot)  │  │ Nearline        │  │ Coldline        │ │
│   │ Recent files    │  │ 30+ days old    │  │ 90+ days old    │ │
│   │ $0.020/GB/mo    │  │ $0.010/GB/mo    │  │ $0.004/GB/mo    │ │
│   └─────────────────┘  └─────────────────┘  └─────────────────┘ │
│                                                                  │
│   Lifecycle Rules: Auto-transition based on access patterns      │
│                                                                  │
└──────────────────────────────────────────┬──────────────────────┘
                                           │
                                           ▼
                              ┌─────────────────────────┐
                              │    GOOGLE CLOUD CDN     │
                              │  ─────────────────────  │
                              │  • Global edge caching  │
                              │  • Signed URLs          │
                              │  • Fast downloads       │
                              └─────────────────────────┘
```

### Service Communication

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    NATS SUBJECT HIERARCHY                                │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  chat.direct.{user_id}              → Direct messages to user          │
│  chat.group.{group_id}              → Group chat messages              │
│  chat.project.{project_id}          → Project chat messages            │
│                                                                         │
│  presence.online.{user_id}          → User online status               │
│  presence.typing.{conversation_id}  → Typing indicators                │
│                                                                         │
│  file.upload.progress.{upload_id}   → Upload progress updates          │
│  file.processing.{file_id}          → Processing status                │
│                                                                         │
│  notification.{user_id}             → User notifications               │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Real-Time Messaging

### Message Flow (Direct Message)

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    DIRECT MESSAGE FLOW                                   │
│                    User A → User B                                       │
└─────────────────────────────────────────────────────────────────────────┘

User A                    Phoenix Server 1           NATS              Phoenix Server 2                    User B
   │                            │                     │                      │                               │
   │  1. Send message           │                     │                      │                               │
   │  ─────────────────────────►│                     │                      │                               │
   │                            │                     │                      │                               │
   │                     ┌──────┴──────┐              │                      │                               │
   │                     │ 2. Validate │              │                      │                               │
   │                     │ 3. Store DB │              │                      │                               │
   │                     │ (async)     │              │                      │                               │
   │                     └──────┬──────┘              │                      │                               │
   │                            │                     │                      │                               │
   │                            │ 4. Publish          │                      │                               │
   │                            │ ───────────────────►│                      │                               │
   │                            │                     │                      │                               │
   │  5. ACK (sent ✓)           │                     │ 6. Route to          │                               │
   │  ◄─────────────────────────│                     │    subscriber        │                               │
   │                            │                     │ ────────────────────►│                               │
   │                            │                     │                      │                               │
   │                            │                     │               ┌──────┴──────┐                        │
   │                            │                     │               │ 7. Find     │                        │
   │                            │                     │               │    User B's │                        │
   │                            │                     │               │    channel  │                        │
   │                            │                     │               └──────┬──────┘                        │
   │                            │                     │                      │                               │
   │                            │                     │                      │ 8. Push message               │
   │                            │                     │                      │ ─────────────────────────────►│
   │                            │                     │                      │                               │
   │                            │                     │                      │              9. Render message│
   │                            │                     │                      │                               │
   │                            │                     │                      │ 10. Send delivery receipt     │
   │                            │                     │                      │ ◄─────────────────────────────│
   │                            │                     │                      │                               │
   │                            │                     │ 11. Route receipt    │                               │
   │                            │                     │ ◄────────────────────│                               │
   │                            │                     │                      │                               │
   │                            │ 12. Deliver receipt │                      │                               │
   │                            │ ◄───────────────────│                      │                               │
   │                            │                     │                      │                               │
   │  13. Update status         │                     │                      │                               │
   │      (delivered ✓✓)        │                     │                      │                               │
   │  ◄─────────────────────────│                     │                      │                               │
   │                            │                     │                      │                               │

Total latency: < 5ms
```

### Offline Message Handling

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    OFFLINE MESSAGE QUEUE                                 │
└─────────────────────────────────────────────────────────────────────────┘

User A sends message to offline User B:

     Phoenix Server
           │
    ┌──────┴──────┐
    │ 1. Check    │
    │    presence │
    │    (Redis)  │
    └──────┬──────┘
           │
           ▼
    User B offline?
           │
           ├── YES ─────────────────────────────┐
           │                                    │
           ▼                                    ▼
    ┌─────────────────┐              ┌─────────────────────┐
    │ 2. Store in     │              │ 3. Trigger push     │
    │    PostgreSQL   │              │    notification     │
    │    (messages)   │              │    (FCM/APNs)       │
    └─────────────────┘              └─────────────────────┘
           │
           │
    When User B comes online:
           │
           ▼
    ┌─────────────────────────────────────────────────────┐
    │ 4. Query undelivered messages                       │
    │    SELECT * FROM messages                           │
    │    WHERE conversation_id IN (user_b_conversations)  │
    │    AND delivered_at IS NULL                         │
    │    ORDER BY created_at ASC                          │
    └─────────────────────────────────────────────────────┘
           │
           ▼
    ┌─────────────────────────────────────────────────────┐
    │ 5. Batch deliver to User B                          │
    │ 6. Update delivered_at timestamps                   │
    │ 7. Send delivery receipts to senders                │
    └─────────────────────────────────────────────────────┘
```

---

## Group Chat Architecture

### Small Groups (< 100 members)

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    SMALL GROUP - DIRECT FAN-OUT                          │
│                    Members: < 100                                        │
└─────────────────────────────────────────────────────────────────────────┘

User sends message to group:

     User A
        │
        │ "Hello team!"
        ▼
┌─────────────────┐
│ Phoenix Server  │
│ ───────────────│
│ 1. Validate     │
│ 2. Store in DB  │
│ 3. Get members  │
│    from cache   │
│ 4. Publish NATS │
└────────┬────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────────┐
│                    NATS Subject                              │
│              "chat.group.{group_id}"                        │
│                                                             │
│  All Phoenix nodes subscribed to this subject               │
└─────────────────────────────────────────────────────────────┘
         │
         ├──────────────►  Phoenix 1 → [User B, User C, User D]
         │
         ├──────────────►  Phoenix 2 → [User E, User F]
         │
         └──────────────►  Phoenix 3 → [User G, User H, ...]

Delivery time: < 10ms to all members
```

### Large Groups (100+ members)

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    LARGE GROUP - TIERED FAN-OUT                          │
│                    Members: 100 - 10,000+                                │
└─────────────────────────────────────────────────────────────────────────┘

User sends message to large group:

     User A
        │
        │ "Company announcement"
        ▼
┌─────────────────┐
│ Phoenix Server  │
│ ───────────────│
│ 1. Validate     │
│ 2. Store in DB  │
│ 3. Publish to   │
│    JetStream    │
│    (persistent) │
└────────┬────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────────┐
│                 NATS JetStream (Persistent)                  │
│              "chat.fanout.{group_id}"                       │
│                                                             │
│  Message persisted for reliability                          │
│  Consumer groups for parallel processing                    │
└───────────────────────────┬─────────────────────────────────┘
                            │
         ┌──────────────────┼──────────────────┐
         ▼                  ▼                  ▼
┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
│ Fan-out Worker 1│ │ Fan-out Worker 2│ │ Fan-out Worker N│
│ ────────────────│ │ ────────────────│ │ ────────────────│
│ Partition 0-999 │ │ Partition 1k-2k │ │ Partition 9k-10k│
│                 │ │                 │ │                 │
│ For each member:│ │ For each member:│ │ For each member:│
│ • Check online  │ │ • Check online  │ │ • Check online  │
│ • Route message │ │ • Route message │ │ • Route message │
└────────┬────────┘ └────────┬────────┘ └────────┬────────┘
         │                   │                   │
         ▼                   ▼                   ▼
   NATS publish        NATS publish        NATS publish
   to individual       to individual       to individual
   user channels       user channels       user channels

Benefits:
• Parallel processing (10 workers = 10x throughput)
• Failed deliveries retried from JetStream
• Back-pressure handling built-in
• Scales linearly with workers
```

### Read Receipts Strategy

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    READ RECEIPTS BY GROUP SIZE                           │
└─────────────────────────────────────────────────────────────────────────┘

SMALL GROUPS (< 50 members):
─────────────────────────────
• Individual read receipts stored
• "Read by: Alice, Bob, Charlie" shown
• Real-time updates for each read

MEDIUM GROUPS (50-500 members):
───────────────────────────────
• Aggregated read counts
• "Read by 45 members" shown
• Batch updates every 5 seconds

LARGE GROUPS (500+ members):
────────────────────────────
• No individual read tracking
• Only "Delivered" status
• Saves significant storage/compute
```

---

## Large File Sharing

### Design Philosophy: Telegram Model

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    WHATSAPP vs TELEGRAM MODEL                            │
└─────────────────────────────────────────────────────────────────────────┘

WhatsApp Model (What we're NOT doing):
─────────────────────────────────────
• Files stored temporarily (30 days)
• Downloaded once, then deleted from server
• Lost if device is lost
• New group members can't see old files
• Limited file size (2GB)

Telegram Model (What we ARE doing):
──────────────────────────────────
• Files stored PERMANENTLY
• Re-downloadable anytime
• Accessible on any device
• New members see full history
• Large file support (10GB+)
• CDN caching for popular files
```

### Chunked Upload Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    RESUMABLE CHUNKED UPLOAD                              │
│                    (10GB file example)                                   │
└─────────────────────────────────────────────────────────────────────────┘

STEP 1: Initialize Upload
─────────────────────────

Client                              Server
  │                                    │
  │  POST /api/uploads/init            │
  │  {                                 │
  │    filename: "project-assets.zip", │
  │    size: 10737418240,              │  // 10GB
  │    mimeType: "application/zip",    │
  │    contentHash: "sha256:abc..."    │  // For deduplication
  │  }                                 │
  │ ──────────────────────────────────►│
  │                                    │
  │                          ┌─────────┴─────────┐
  │                          │ Check hash exists │
  │                          │ (deduplication)   │
  │                          └─────────┬─────────┘
  │                                    │
  │  {                                 │
  │    uploadId: "upl_xyz123",         │
  │    chunkSize: 10485760,            │  // 10MB chunks
  │    totalChunks: 1024,              │
  │    uploadUrl: "/api/uploads/...",  │
  │    duplicate: false                │  // true = instant complete
  │  }                                 │
  │ ◄──────────────────────────────────│


STEP 2: Parallel Chunk Upload
─────────────────────────────

Client uploads 5 chunks in parallel:

    ┌─────────────────────────────────────────────────────────────────┐
    │                                                                 │
    │   Chunk 0 ──────►  PUT /uploads/{id}/0  ──────► Cloud Storage  │
    │   Chunk 1 ──────►  PUT /uploads/{id}/1  ──────► Cloud Storage  │
    │   Chunk 2 ──────►  PUT /uploads/{id}/2  ──────► Cloud Storage  │
    │   Chunk 3 ──────►  PUT /uploads/{id}/3  ──────► Cloud Storage  │
    │   Chunk 4 ──────►  PUT /uploads/{id}/4  ──────► Cloud Storage  │
    │                                                                 │
    │   Each chunk: 10MB                                              │
    │   Parallel: 5 chunks = 50MB in flight                          │
    │   Total: 1024 chunks for 10GB file                             │
    │                                                                 │
    └─────────────────────────────────────────────────────────────────┘

Progress tracking via NATS:
    
    Subject: file.upload.progress.{upload_id}
    Payload: { chunks_complete: 512, total: 1024, percent: 50 }


STEP 3: Network Interruption Recovery
─────────────────────────────────────

    ┌─────────────────────────────────────────────────────────────────┐
    │                                                                 │
    │   Upload interrupted at chunk 512                               │
    │                                                                 │
    │   Client reconnects:                                            │
    │   GET /api/uploads/{id}/status                                  │
    │                                                                 │
    │   Response:                                                     │
    │   {                                                             │
    │     uploadedChunks: [0,1,2,...,511],                           │
    │     missingChunks: [512,513,...,1023],                         │
    │     progress: 50%                                               │
    │   }                                                             │
    │                                                                 │
    │   Client resumes from chunk 512                                 │
    │   (No re-upload of first 5GB!)                                 │
    │                                                                 │
    └─────────────────────────────────────────────────────────────────┘


STEP 4: Complete & Compose
──────────────────────────

Client                              Server                    Cloud Storage
  │                                    │                            │
  │  POST /api/uploads/{id}/complete   │                            │
  │ ──────────────────────────────────►│                            │
  │                                    │                            │
  │                                    │  Compose chunks            │
  │                                    │ ──────────────────────────►│
  │                                    │                            │
  │                                    │  Verify checksum           │
  │                                    │ ◄──────────────────────────│
  │                                    │                            │
  │                                    │  Delete chunk objects      │
  │                                    │ ──────────────────────────►│
  │                                    │                            │
  │  {                                 │                            │
  │    fileId: "file_abc123",          │                            │
  │    url: "/api/files/file_abc123",  │                            │
  │    size: 10737418240               │                            │
  │  }                                 │                            │
  │ ◄──────────────────────────────────│                            │
```

### Deduplication System

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    CONTENT-BASED DEDUPLICATION                           │
│                    (Save 30-50% storage costs)                          │
└─────────────────────────────────────────────────────────────────────────┘

Scenario: 100 users share same 5GB video file
─────────────────────────────────────────────

WITHOUT Deduplication:
┌─────────────────────────────────────────┐
│ Storage: 100 × 5GB = 500GB              │
│ Cost: 500GB × $0.02 = $10/month         │
└─────────────────────────────────────────┘

WITH Deduplication:
┌─────────────────────────────────────────┐
│ Storage: 1 × 5GB = 5GB                  │
│ Cost: 5GB × $0.02 = $0.10/month         │
│ Savings: 99%                            │
└─────────────────────────────────────────┘


How It Works:
─────────────

User A uploads "video.mp4":
┌─────────────────────────────────────────────────────────────────────────┐
│ 1. Client calculates SHA-256 hash: "abc123..."                         │
│ 2. Client sends hash to server                                         │
│ 3. Server checks: SELECT * FROM files WHERE content_hash = 'abc123'    │
│ 4. Not found → Proceed with upload                                     │
│ 5. Create file record with hash                                        │
└─────────────────────────────────────────────────────────────────────────┘

User B uploads same "video.mp4":
┌─────────────────────────────────────────────────────────────────────────┐
│ 1. Client calculates SHA-256 hash: "abc123..."                         │
│ 2. Client sends hash to server                                         │
│ 3. Server checks: SELECT * FROM files WHERE content_hash = 'abc123'    │
│ 4. FOUND! → Skip upload entirely                                       │
│ 5. Create file_share linking to existing file                          │
│ 6. Return success immediately (instant "upload")                       │
└─────────────────────────────────────────────────────────────────────────┘

Database State:
┌─────────────────────────────────────────────────────────────────────────┐
│ files                                                                   │
│ ───────────────────────────────────────────────────────────────────────│
│ id: file_001                                                           │
│ storage_path: "uploads/2026/02/abc123.mp4"                             │
│ content_hash: "abc123..."                                              │
│ size_bytes: 5368709120                                                 │
│ uploaded_by: user_a                                                    │
│ reference_count: 100  ← Tracks how many users reference this file      │
├─────────────────────────────────────────────────────────────────────────┤
│ file_shares                                                            │
│ ───────────────────────────────────────────────────────────────────────│
│ file_id: file_001, user_id: user_a (owner)                            │
│ file_id: file_001, user_id: user_b (shared)                           │
│ file_id: file_001, user_id: user_c (shared)                           │
│ ... (100 shares, 1 physical file)                                      │
└─────────────────────────────────────────────────────────────────────────┘
```

### Secure File Download

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    SIGNED URL DOWNLOAD FLOW                              │
└─────────────────────────────────────────────────────────────────────────┘

Client                       API Server                   Cloud Storage/CDN
   │                              │                              │
   │  GET /api/files/{id}         │                              │
   │  Authorization: Bearer xxx   │                              │
   │ ────────────────────────────►│                              │
   │                              │                              │
   │                       ┌──────┴──────┐                       │
   │                       │ 1. Verify   │                       │
   │                       │    auth     │                       │
   │                       │ 2. Check    │                       │
   │                       │    access   │                       │
   │                       │ 3. Generate │                       │
   │                       │    signed   │                       │
   │                       │    URL      │                       │
   │                       └──────┬──────┘                       │
   │                              │                              │
   │  {                           │                              │
   │    downloadUrl: "https://    │                              │
   │      cdn.radiodesignz.com/   │                              │
   │      files/abc123?           │                              │
   │      X-Goog-Signature=xxx&   │                              │
   │      X-Goog-Expires=3600"    │  ← URL valid for 1 hour     │
   │  }                           │                              │
   │ ◄────────────────────────────│                              │
   │                              │                              │
   │  GET {downloadUrl}           │                              │
   │ ─────────────────────────────────────────────────────────────►│
   │                              │                              │
   │  [File stream]               │                              │
   │ ◄─────────────────────────────────────────────────────────────│
   │                              │                              │

Benefits of Signed URLs:
• Time-limited (1 hour default)
• User-specific (can't be shared)
• Served from CDN edge (fast)
• No load on application servers
• Audit trail (who accessed what)
```

---

## File Management System

### Virtual Folder Structure

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    FILE PORTAL / BROWSER UI                              │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│  📁 My Files                                                             │
│  ├── 📁 Projects                                                         │
│  │   ├── 📁 Project Alpha                                                │
│  │   │   ├── 📁 Documents                                                │
│  │   │   │   ├── 📄 requirements.pdf (2.1 MB)          ↗ View │ ⬇ │ 🔗 │
│  │   │   │   ├── 📄 contract-v2.docx (500 KB)          ↗ View │ ⬇ │ 🔗 │
│  │   │   │   └── 📄 meeting-notes.md (12 KB)           ↗ View │ ⬇ │ 🔗 │
│  │   │   ├── 📁 Designs                                                  │
│  │   │   │   ├── 🖼️ floor-plan-v1.dwg (150 MB)         ↗ View │ ⬇ │ 🔗 │
│  │   │   │   ├── 🖼️ floor-plan-v2.dwg (180 MB)         ↗ View │ ⬇ │ 🔗 │
│  │   │   │   └── 🖼️ 3d-render.blend (2.5 GB)           ↗ View │ ⬇ │ 🔗 │
│  │   │   └── 📁 Site Survey                                              │
│  │   │       ├── 📹 drone-footage.mp4 (8.5 GB)         ↗ View │ ⬇ │ 🔗 │
│  │   │       └── 📦 photos.zip (2.1 GB)                ↗ View │ ⬇ │ 🔗 │
│  │   │                                                                   │
│  │   └── 📁 Project Beta                                                 │
│  │       └── ...                                                         │
│  │                                                                       │
│  ├── 📁 Shared with Me                                 👥 12 files       │
│  │   ├── 📄 vendor-proposal.pdf (from: ABC Corp)                        │
│  │   └── 📄 budget-estimate.xlsx (from: John Doe)                       │
│  │                                                                       │
│  ├── 📁 Chat Attachments                               💬 Auto-organized │
│  │   ├── 📁 Project Alpha Team (group)                                   │
│  │   │   └── (all files shared in this group chat)                      │
│  │   ├── 📁 John Doe (DM)                                                │
│  │   │   └── (all files shared in this conversation)                    │
│  │   └── 📁 Client: XYZ Corp                                             │
│  │       └── (all files from this client)                               │
│  │                                                                       │
│  └── 📁 Task Attachments                               ✅ Auto-organized │
│      ├── 📁 My Tasks                                                     │
│      │   └── (files attached to my assigned tasks)                      │
│      └── 📁 Task Updates                                                 │
│          └── (files from task update submissions)                       │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘

Features:
─────────
• Files can appear in multiple virtual folders
• Auto-organization by project, chat, task
• Quick preview for images/PDFs
• Direct download button
• Share link generation
• Full-text search across filenames
```

### File Access Across Platform

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    FILE INTEGRATION POINTS                               │
└─────────────────────────────────────────────────────────────────────────┘

PROJECTS
─────────
┌─────────────────────────────────────────┐
│ Project: Alpha Construction             │
│ ─────────────────────────────────────── │
│                                         │
│ Documents (5 files, 12.5 GB)  [+ Add]  │
│ ┌─────────────────────────────────────┐ │
│ │ 📄 contract.pdf      │ 2.1 MB │ ⬇  │ │
│ │ 📄 requirements.docx │ 500 KB │ ⬇  │ │
│ │ 🖼️ site-plan.dwg     │ 8.2 GB │ ⬇  │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ [View All in File Portal]               │
└─────────────────────────────────────────┘

TASKS
─────
┌─────────────────────────────────────────┐
│ Task: Complete Site Survey              │
│ ─────────────────────────────────────── │
│                                         │
│ Attachments (2 files)         [+ Add]  │
│ ┌─────────────────────────────────────┐ │
│ │ 📹 drone-video.mp4   │ 5.2 GB │ ⬇  │ │
│ │ 📦 photos.zip        │ 1.8 GB │ ⬇  │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ Updates:                                │
│ ┌─────────────────────────────────────┐ │
│ │ John (2h ago): Completed survey     │ │
│ │ 📷 survey-results.pdf │ 15 MB │ ⬇  │ │
│ └─────────────────────────────────────┘ │
└─────────────────────────────────────────┘

MESSAGES
────────
┌─────────────────────────────────────────┐
│ Chat: Project Alpha Team                │
│ ─────────────────────────────────────── │
│                                         │
│ Alice: Here's the updated floor plan    │
│ ┌─────────────────────────────────────┐ │
│ │ 🖼️ floor-plan-v3.dwg                │ │
│ │ 180 MB                              │ │
│ │ [Download] [Open in Portal]         │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ Bob: Thanks! I'll review today          │
│                                         │
│ [📎 Attach File] [📷 Image] [Message]  │
└─────────────────────────────────────────┘
```

---

## Database Schema

### Files Table

```sql
-- Core files table (metadata only, ~500 bytes per record)
CREATE TABLE files (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Storage reference (NOT the actual file)
    storage_bucket      VARCHAR(100) NOT NULL,
    storage_path        VARCHAR(500) NOT NULL,
    storage_class       VARCHAR(20) DEFAULT 'STANDARD', -- STANDARD, NEARLINE, COLDLINE
    
    -- File info
    original_name       VARCHAR(255) NOT NULL,
    mime_type           VARCHAR(100) NOT NULL,
    size_bytes          BIGINT NOT NULL,
    
    -- Deduplication
    content_hash        VARCHAR(64) NOT NULL,   -- SHA-256
    reference_count     INTEGER DEFAULT 1,      -- For cleanup
    
    -- Processing
    has_thumbnail       BOOLEAN DEFAULT false,
    thumbnail_path      VARCHAR(500),
    is_virus_scanned    BOOLEAN DEFAULT false,
    virus_scan_result   VARCHAR(20),            -- clean, infected, error
    
    -- Chunked upload tracking
    upload_id           VARCHAR(100),
    total_chunks        INTEGER,
    uploaded_chunks     INTEGER DEFAULT 0,
    upload_status       VARCHAR(20) DEFAULT 'pending',
    
    -- Ownership
    uploaded_by         UUID NOT NULL REFERENCES users(id),
    
    -- Organization
    project_id          UUID REFERENCES projects(id),
    
    -- Access control
    visibility          VARCHAR(20) DEFAULT 'private',
    
    -- Timestamps
    created_at          TIMESTAMPTZ DEFAULT NOW(),
    updated_at          TIMESTAMPTZ DEFAULT NOW(),
    last_accessed_at    TIMESTAMPTZ,
    
    -- Soft delete
    is_deleted          BOOLEAN DEFAULT false,
    deleted_at          TIMESTAMPTZ,
    
    -- Indexes
    CONSTRAINT unique_content_hash UNIQUE (content_hash)
);

CREATE INDEX idx_files_uploaded_by ON files(uploaded_by);
CREATE INDEX idx_files_project ON files(project_id);
CREATE INDEX idx_files_content_hash ON files(content_hash);
CREATE INDEX idx_files_created_at ON files(created_at DESC);
CREATE INDEX idx_files_search ON files USING gin(to_tsvector('english', original_name));
```

### File Shares & Access

```sql
-- File sharing permissions
CREATE TABLE file_shares (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    file_id                 UUID NOT NULL REFERENCES files(id) ON DELETE CASCADE,
    
    -- Share target (one of these will be set)
    shared_with_user        UUID REFERENCES users(id),
    shared_with_project     UUID REFERENCES projects(id),
    shared_with_company     UUID REFERENCES companies(id),
    shared_with_conversation UUID REFERENCES conversations(id),
    
    -- Permissions
    can_view                BOOLEAN DEFAULT true,
    can_download            BOOLEAN DEFAULT true,
    can_reshare             BOOLEAN DEFAULT false,
    can_delete              BOOLEAN DEFAULT false,
    
    -- Tracking
    shared_by               UUID NOT NULL REFERENCES users(id),
    shared_at               TIMESTAMPTZ DEFAULT NOW(),
    expires_at              TIMESTAMPTZ,            -- Optional expiry
    
    -- Access tracking
    last_accessed_at        TIMESTAMPTZ,
    access_count            INTEGER DEFAULT 0
);

CREATE INDEX idx_shares_file ON file_shares(file_id);
CREATE INDEX idx_shares_user ON file_shares(shared_with_user);
CREATE INDEX idx_shares_project ON file_shares(shared_with_project);
CREATE INDEX idx_shares_conversation ON file_shares(shared_with_conversation);
```

### Virtual Folders

```sql
-- Virtual folder structure (files can appear in multiple folders)
CREATE TABLE virtual_folders (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(id),
    
    name            VARCHAR(255) NOT NULL,
    parent_id       UUID REFERENCES virtual_folders(id),
    path            VARCHAR(1000),  -- Materialized: "/Projects/Alpha/Documents"
    
    -- Auto-generated folders
    source_type     VARCHAR(20),    -- 'manual', 'project', 'conversation', 'task'
    source_id       UUID,
    
    -- Metadata
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT unique_user_path UNIQUE (user_id, path)
);

CREATE INDEX idx_folders_user ON virtual_folders(user_id);
CREATE INDEX idx_folders_parent ON virtual_folders(parent_id);
CREATE INDEX idx_folders_source ON virtual_folders(source_type, source_id);

-- File-to-folder mapping (many-to-many)
CREATE TABLE file_folder_links (
    file_id         UUID NOT NULL REFERENCES files(id) ON DELETE CASCADE,
    folder_id       UUID NOT NULL REFERENCES virtual_folders(id) ON DELETE CASCADE,
    added_at        TIMESTAMPTZ DEFAULT NOW(),
    
    PRIMARY KEY (file_id, folder_id)
);

CREATE INDEX idx_folder_links_folder ON file_folder_links(folder_id);
```

### Messages with Attachments

```sql
-- Conversations (direct, group, project)
CREATE TABLE conversations (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type            VARCHAR(20) NOT NULL,   -- 'direct', 'group', 'project'
    
    -- Group info
    name            VARCHAR(255),
    description     TEXT,
    avatar_file_id  UUID REFERENCES files(id),
    
    -- Settings
    is_public       BOOLEAN DEFAULT false,
    max_members     INTEGER DEFAULT 10000,
    
    -- Project link
    project_id      UUID REFERENCES projects(id),
    
    -- Timestamps
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW(),
    last_message_at TIMESTAMPTZ
);

-- Conversation members
CREATE TABLE conversation_members (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id     UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    user_id             UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    role                VARCHAR(20) DEFAULT 'member',
    is_muted            BOOLEAN DEFAULT false,
    muted_until         TIMESTAMPTZ,
    
    -- Read tracking
    last_read_at        TIMESTAMPTZ,
    last_read_message_id UUID,
    unread_count        INTEGER DEFAULT 0,
    
    joined_at           TIMESTAMPTZ DEFAULT NOW(),
    invited_by          UUID REFERENCES users(id),
    
    CONSTRAINT unique_conversation_member UNIQUE (conversation_id, user_id)
);

CREATE INDEX idx_members_user ON conversation_members(user_id);
CREATE INDEX idx_members_conversation ON conversation_members(conversation_id);

-- Messages (partitioned for performance)
CREATE TABLE messages (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id     UUID NOT NULL,
    sender_id           UUID NOT NULL REFERENCES users(id),
    
    -- Content
    content             TEXT,
    content_type        VARCHAR(20) DEFAULT 'text',
    
    -- Reply reference
    reply_to_id         UUID,
    
    -- Status
    is_edited           BOOLEAN DEFAULT false,
    edited_at           TIMESTAMPTZ,
    is_deleted          BOOLEAN DEFAULT false,
    deleted_at          TIMESTAMPTZ,
    
    -- Delivery
    delivered_at        TIMESTAMPTZ,
    
    created_at          TIMESTAMPTZ DEFAULT NOW()
) PARTITION BY HASH (conversation_id);

-- Create 8 partitions for parallel queries
CREATE TABLE messages_p0 PARTITION OF messages FOR VALUES WITH (MODULUS 8, REMAINDER 0);
CREATE TABLE messages_p1 PARTITION OF messages FOR VALUES WITH (MODULUS 8, REMAINDER 1);
CREATE TABLE messages_p2 PARTITION OF messages FOR VALUES WITH (MODULUS 8, REMAINDER 2);
CREATE TABLE messages_p3 PARTITION OF messages FOR VALUES WITH (MODULUS 8, REMAINDER 3);
CREATE TABLE messages_p4 PARTITION OF messages FOR VALUES WITH (MODULUS 8, REMAINDER 4);
CREATE TABLE messages_p5 PARTITION OF messages FOR VALUES WITH (MODULUS 8, REMAINDER 5);
CREATE TABLE messages_p6 PARTITION OF messages FOR VALUES WITH (MODULUS 8, REMAINDER 6);
CREATE TABLE messages_p7 PARTITION OF messages FOR VALUES WITH (MODULUS 8, REMAINDER 7);

CREATE INDEX idx_messages_conversation_time ON messages(conversation_id, created_at DESC);
CREATE INDEX idx_messages_sender ON messages(sender_id);

-- Message attachments (links messages to files)
CREATE TABLE message_attachments (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    message_id      UUID NOT NULL,
    file_id         UUID NOT NULL REFERENCES files(id),
    
    -- Display options
    display_name    VARCHAR(255),
    thumbnail_url   VARCHAR(500),
    
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_attachments_message ON message_attachments(message_id);
CREATE INDEX idx_attachments_file ON message_attachments(file_id);

-- Read receipts (for small groups only)
CREATE TABLE message_reads (
    message_id      UUID NOT NULL,
    user_id         UUID NOT NULL REFERENCES users(id),
    read_at         TIMESTAMPTZ DEFAULT NOW(),
    
    PRIMARY KEY (message_id, user_id)
);

CREATE INDEX idx_reads_message ON message_reads(message_id);
```

### Task Attachments

```sql
-- Task file attachments
CREATE TABLE task_attachments (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id         UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    file_id         UUID NOT NULL REFERENCES files(id),
    
    attachment_type VARCHAR(20) DEFAULT 'general', -- 'general', 'update', 'deliverable'
    
    added_by        UUID NOT NULL REFERENCES users(id),
    added_at        TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_task_attachments_task ON task_attachments(task_id);
CREATE INDEX idx_task_attachments_file ON task_attachments(file_id);

-- Task update attachments
CREATE TABLE task_update_attachments (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_update_id  UUID NOT NULL REFERENCES task_updates(id) ON DELETE CASCADE,
    file_id         UUID NOT NULL REFERENCES files(id),
    
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_update_attachments_update ON task_update_attachments(task_update_id);
```

---

## API Specifications

### Upload API

```yaml
# Initialize upload
POST /api/v1/uploads/init
Request:
  {
    "filename": "project-assets.zip",
    "size": 10737418240,
    "mimeType": "application/zip",
    "contentHash": "sha256:abc123...",
    "projectId": "uuid",           # Optional
    "folderId": "uuid"             # Optional
  }
Response:
  {
    "uploadId": "upl_xyz123",
    "chunkSize": 10485760,
    "totalChunks": 1024,
    "uploadUrl": "/api/v1/uploads/upl_xyz123/chunks",
    "duplicate": false,
    "existingFileId": null         # Set if duplicate
  }

# Upload chunk
PUT /api/v1/uploads/{uploadId}/chunks/{chunkIndex}
Headers:
  Content-Type: application/octet-stream
  X-Chunk-Hash: sha256:...
Body: [binary chunk data]
Response:
  {
    "chunkIndex": 0,
    "received": true
  }

# Get upload status
GET /api/v1/uploads/{uploadId}/status
Response:
  {
    "uploadId": "upl_xyz123",
    "uploadedChunks": [0, 1, 2, ..., 511],
    "missingChunks": [512, 513, ..., 1023],
    "progress": 50.0,
    "expiresAt": "2026-02-04T12:00:00Z"
  }

# Complete upload
POST /api/v1/uploads/{uploadId}/complete
Response:
  {
    "fileId": "file_abc123",
    "url": "/api/v1/files/file_abc123",
    "size": 10737418240,
    "contentHash": "sha256:abc123..."
  }
```

### Files API

```yaml
# Get file metadata
GET /api/v1/files/{fileId}
Response:
  {
    "id": "file_abc123",
    "name": "project-assets.zip",
    "mimeType": "application/zip",
    "size": 10737418240,
    "uploadedBy": { "id": "...", "name": "John Doe" },
    "createdAt": "2026-02-03T10:00:00Z",
    "thumbnailUrl": null,
    "downloadUrl": "https://cdn.../signed-url"
  }

# Get download URL
GET /api/v1/files/{fileId}/download
Response:
  {
    "url": "https://cdn.radiodesignz.com/files/...?signature=...",
    "expiresAt": "2026-02-03T11:00:00Z",
    "filename": "project-assets.zip"
  }

# Share file
POST /api/v1/files/{fileId}/share
Request:
  {
    "shareWith": {
      "type": "user",              # user, project, company, conversation
      "id": "user_xyz"
    },
    "permissions": {
      "canDownload": true,
      "canReshare": false
    },
    "expiresAt": "2026-03-03T00:00:00Z"  # Optional
  }
Response:
  {
    "shareId": "share_123",
    "shareLink": "https://app.radiodesignz.com/files/share/abc123"
  }

# List files
GET /api/v1/files?projectId=xxx&folderId=xxx&search=keyword
Response:
  {
    "files": [...],
    "pagination": {
      "page": 1,
      "pageSize": 50,
      "total": 150
    }
  }
```

### Messaging API (WebSocket)

```yaml
# Connect to Phoenix Channel
wss://messaging.radiodesignz.com/socket/websocket?token=jwt_token

# Join conversation channel
{
  "topic": "conversation:conv_123",
  "event": "phx_join",
  "payload": {},
  "ref": "1"
}

# Send message
{
  "topic": "conversation:conv_123",
  "event": "new_message",
  "payload": {
    "content": "Hello team!",
    "attachments": ["file_abc123"],
    "replyTo": null
  },
  "ref": "2"
}

# Receive message (broadcast to all members)
{
  "topic": "conversation:conv_123",
  "event": "message",
  "payload": {
    "id": "msg_xyz",
    "senderId": "user_123",
    "content": "Hello team!",
    "attachments": [...],
    "createdAt": "2026-02-03T10:00:00Z"
  }
}

# Typing indicator
{
  "topic": "conversation:conv_123",
  "event": "typing",
  "payload": { "isTyping": true },
  "ref": "3"
}

# Mark as read
{
  "topic": "conversation:conv_123",
  "event": "mark_read",
  "payload": { "messageId": "msg_xyz" },
  "ref": "4"
}

# Presence (who's online)
{
  "topic": "conversation:conv_123",
  "event": "presence_state",
  "payload": {
    "user_123": { "online_at": "...", "status": "online" },
    "user_456": { "online_at": "...", "status": "away" }
  }
}
```

---

## Cost Analysis

### Monthly Infrastructure Cost (1M Users, 10TB Files)

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    MONTHLY COST BREAKDOWN                                │
│                   (1M users, 10TB total storage)                        │
└─────────────────────────────────────────────────────────────────────────┘

COMPUTE
───────
Phoenix Servers (messaging):
  2× n2-standard-8 (8 vCPU, 32GB RAM)
  2,000,000 connections each
  Cost: 2 × $200 = $400/month

Upload/Download Service:
  2× n2-standard-4 (4 vCPU, 16GB RAM)
  Cost: 2 × $100 = $200/month

API Service (NestJS on Cloud Run):
  ~$100/month (auto-scaling)

NATS Cluster:
  3× n2-standard-2 (3-node cluster)
  Cost: 3 × $50 = $150/month

─────────────────────────────────────────
Compute Subtotal:                  $850/month


STORAGE
───────
Google Cloud Storage (with lifecycle):
  Hot (Standard) - 30%:   3,000 GB × $0.020 = $60
  Nearline - 40%:         4,000 GB × $0.010 = $40
  Coldline - 30%:         3,000 GB × $0.004 = $12

─────────────────────────────────────────
Storage Subtotal:                  $112/month
With deduplication (30% savings):   $78/month


EGRESS
──────
Cloud CDN (20% of files accessed monthly):
  2,000 GB × $0.08 = $160/month

─────────────────────────────────────────
Egress Subtotal:                   $160/month


DATABASE
────────
Cloud SQL (PostgreSQL):
  db-standard-4 (4 vCPU, 15GB RAM, 500GB SSD)
  Cost: $200/month

Redis (Memorystore):
  5GB instance
  Cost: $150/month

─────────────────────────────────────────
Database Subtotal:                 $350/month


═════════════════════════════════════════
TOTAL MONTHLY COST:              ~$1,438/month
═════════════════════════════════════════

Per-user cost: $1,438 / 1,000,000 = $0.0014/user/month
              = $0.017/user/year
```

### Comparison with Alternatives

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    COST COMPARISON (1M Users)                            │
├────────────────────┬──────────────┬──────────────┬─────────────────────┤
│ Solution           │ Monthly Cost │ Latency      │ Notes               │
├────────────────────┼──────────────┼──────────────┼─────────────────────┤
│ Phoenix + NATS     │ ~$1,500      │ <5ms         │ Self-hosted         │
│ Node.js + Redis    │ ~$3,500      │ 10-30ms      │ More servers needed │
│ Firebase           │ ~$5,000+     │ 100-200ms    │ Unpredictable spikes│
│ Ably               │ ~$8,000      │ 50-100ms     │ Per-message pricing │
│ Pusher             │ ~$10,000     │ 50-150ms     │ Per-message pricing │
└────────────────────┴──────────────┴──────────────┴─────────────────────┘
```

---

## Deployment Guide

### Prerequisites

```bash
# Install Elixir
# macOS
brew install elixir

# Ubuntu
wget https://packages.erlang-solutions.com/erlang-solutions_2.0_all.deb
sudo dpkg -i erlang-solutions_2.0_all.deb
sudo apt-get update
sudo apt-get install esl-erlang elixir

# Verify installation
elixir --version
```

### Project Setup

```bash
# Create new Phoenix project
mix archive.install hex phx_new
mix phx.new radio_messaging --no-ecto --no-html --no-assets

cd radio_messaging

# Add dependencies to mix.exs
# {:gnat, "~> 1.6"},           # NATS client
# {:redix, "~> 1.2"},          # Redis client
# {:ecto_sql, "~> 3.10"},      # Database
# {:postgrex, "~> 0.17"},      # PostgreSQL adapter
# {:jason, "~> 1.4"},          # JSON encoding
# {:joken, "~> 2.6"},          # JWT handling

# Install dependencies
mix deps.get

# Configure for production
export MIX_ENV=prod
mix compile
```

### Docker Configuration

```dockerfile
# Dockerfile
FROM elixir:1.15-alpine AS builder

WORKDIR /app

# Install build dependencies
RUN apk add --no-cache build-base git

# Install hex and rebar
RUN mix local.hex --force && mix local.rebar --force

# Set environment
ENV MIX_ENV=prod

# Copy config and dependencies
COPY mix.exs mix.lock ./
RUN mix deps.get --only prod
RUN mix deps.compile

# Copy source
COPY . .

# Compile and build release
RUN mix compile
RUN mix release

# Runtime image
FROM alpine:3.18

RUN apk add --no-cache libstdc++ openssl ncurses-libs

WORKDIR /app

COPY --from=builder /app/_build/prod/rel/radio_messaging ./

ENV HOME=/app

CMD ["bin/radio_messaging", "start"]
```

### GKE Deployment

```yaml
# kubernetes/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: radio-messaging
spec:
  replicas: 2
  selector:
    matchLabels:
      app: radio-messaging
  template:
    metadata:
      labels:
        app: radio-messaging
    spec:
      containers:
      - name: radio-messaging
        image: gcr.io/radiodesignz/messaging:latest
        ports:
        - containerPort: 4000
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: db-credentials
              key: url
        - name: NATS_URL
          value: "nats://nats-cluster:4222"
        - name: REDIS_URL
          valueFrom:
            secretKeyRef:
              name: redis-credentials
              key: url
        - name: SECRET_KEY_BASE
          valueFrom:
            secretKeyRef:
              name: app-secrets
              key: secret-key-base
        resources:
          requests:
            memory: "4Gi"
            cpu: "2"
          limits:
            memory: "8Gi"
            cpu: "4"
---
apiVersion: v1
kind: Service
metadata:
  name: radio-messaging
spec:
  type: LoadBalancer
  ports:
  - port: 443
    targetPort: 4000
  selector:
    app: radio-messaging
```

### NATS Cluster Setup

```yaml
# kubernetes/nats-cluster.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: nats-config
data:
  nats.conf: |
    port: 4222
    http_port: 8222
    
    cluster {
      name: radiodesignz
      port: 6222
      routes: [
        nats://nats-0.nats:6222
        nats://nats-1.nats:6222
        nats://nats-2.nats:6222
      ]
    }
    
    jetstream {
      store_dir: /data
      max_mem: 1G
      max_file: 10G
    }
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: nats
spec:
  serviceName: nats
  replicas: 3
  selector:
    matchLabels:
      app: nats
  template:
    metadata:
      labels:
        app: nats
    spec:
      containers:
      - name: nats
        image: nats:2.10-alpine
        ports:
        - containerPort: 4222
        - containerPort: 6222
        - containerPort: 8222
        volumeMounts:
        - name: config
          mountPath: /etc/nats
        - name: data
          mountPath: /data
      volumes:
      - name: config
        configMap:
          name: nats-config
  volumeClaimTemplates:
  - metadata:
      name: data
    spec:
      accessModes: ["ReadWriteOnce"]
      resources:
        requests:
          storage: 20Gi
```

---

## References

### Documentation

- [Phoenix Framework](https://hexdocs.pm/phoenix/overview.html)
- [Phoenix Channels](https://hexdocs.pm/phoenix/channels.html)
- [Phoenix Presence](https://hexdocs.pm/phoenix/Phoenix.Presence.html)
- [NATS Documentation](https://docs.nats.io/)
- [NATS JetStream](https://docs.nats.io/nats-concepts/jetstream)
- [Google Cloud Storage](https://cloud.google.com/storage/docs)
- [Resumable Uploads](https://cloud.google.com/storage/docs/resumable-uploads)

### Architecture References

- [WhatsApp Architecture (Erlang Factory)](http://www.erlang-factory.com/static/upload/media/1394350183453526efsf2014whatsappscaling.pdf)
- [Discord's Elixir Usage](https://discord.com/blog/how-discord-scaled-elixir-to-5-000-000-concurrent-users)
- [Telegram File Sharing](https://core.telegram.org/api/files)

---

*Document Version: 1.0*  
*Last Updated: February 3, 2026*  
*Author: RadioDesignz Team*
