# RadioDesignz - Google Cloud SQL Setup Guide

> **Complete Tutorial for Setting Up Cloud SQL on Google Cloud Platform**  
> *From Zero to Production-Ready Database*

---

## Table of Contents

1. [Introduction & Prerequisites](#introduction--prerequisites)
2. [Understanding Cloud SQL](#understanding-cloud-sql)
3. [System Design Concepts](#system-design-concepts)
4. [GCP Project Setup](#gcp-project-setup)
5. [Enabling Required APIs](#enabling-required-apis)
6. [Service Accounts & IAM](#service-accounts--iam)
7. [Creating Cloud SQL Instance](#creating-cloud-sql-instance)
8. [Database Configuration](#database-configuration)
9. [Connection Methods](#connection-methods)
10. [Security Best Practices](#security-best-practices)
11. [Connecting from Application](#connecting-from-application)
12. [Monitoring & Maintenance](#monitoring--maintenance)
13. [Cost Optimization](#cost-optimization)
14. [Troubleshooting](#troubleshooting)

---

## Introduction & Prerequisites

### What You'll Learn

This guide will teach you how to:

1. Set up a Google Cloud Platform project
2. Enable necessary APIs
3. Create and configure service accounts with proper permissions
4. Deploy a Cloud SQL PostgreSQL instance
5. Connect your application securely
6. Monitor and maintain your database

### Prerequisites

| Requirement | Description |
|-------------|-------------|
| **Google Account** | Gmail or Google Workspace account |
| **Billing Account** | Credit card linked to GCP for billing |
| **Basic SQL Knowledge** | Understanding of databases |
| **Command Line** | Familiarity with terminal/PowerShell |

### Tools You'll Need

```bash
# Install Google Cloud CLI
# Windows (PowerShell as Admin):
(New-Object Net.WebClient).DownloadFile("https://dl.google.com/dl/cloudsdk/channels/rapid/GoogleCloudSDKInstaller.exe", "$env:Temp\GoogleCloudSDKInstaller.exe")
& $env:Temp\GoogleCloudSDKInstaller.exe

# macOS:
brew install google-cloud-sdk

# Linux:
curl https://sdk.cloud.google.com | bash

# Verify installation
gcloud --version
```

---

## Understanding Cloud SQL

### What is Cloud SQL?

Cloud SQL is Google's **fully managed relational database service** that supports:

- **PostgreSQL** (what we'll use)
- **MySQL**
- **SQL Server**

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    CLOUD SQL vs SELF-MANAGED                            │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  SELF-MANAGED (VM + Database):                                          │
│  ─────────────────────────────                                          │
│  ✗ You manage OS updates                                                │
│  ✗ You configure backups                                                │
│  ✗ You handle replication                                               │
│  ✗ You manage failover                                                  │
│  ✗ You scale manually                                                   │
│  ✗ You patch security vulnerabilities                                   │
│                                                                         │
│  CLOUD SQL (Managed):                                                   │
│  ────────────────────                                                   │
│  ✓ Google manages OS updates                                            │
│  ✓ Automatic daily backups                                              │
│  ✓ Built-in replication                                                 │
│  ✓ Automatic failover (HA)                                              │
│  ✓ Easy scaling                                                         │
│  ✓ Automatic security patches                                           │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### Cloud SQL Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    CLOUD SQL ARCHITECTURE                                │
└─────────────────────────────────────────────────────────────────────────┘

                    Your Application
                         │
                         │ Connection (SSL/TLS)
                         ▼
            ┌────────────────────────────┐
            │     Cloud SQL Proxy        │
            │   (Connection Security)    │
            └────────────┬───────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                     Google Cloud Network                                 │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                    Cloud SQL Instance                            │   │
│  │  ┌─────────────────────┐     ┌─────────────────────┐            │   │
│  │  │   Primary Instance  │────►│  Standby (Failover) │            │   │
│  │  │   (us-central1-a)   │     │   (us-central1-b)   │            │   │
│  │  └─────────────────────┘     └─────────────────────┘            │   │
│  │           │                                                      │   │
│  │           ▼                                                      │   │
│  │  ┌─────────────────────┐                                        │   │
│  │  │   Read Replicas     │                                        │   │
│  │  │  (Optional Scale)   │                                        │   │
│  │  └─────────────────────┘                                        │   │
│  │                                                                  │   │
│  │  Automated:                                                      │   │
│  │  • Backups (Daily)                                               │   │
│  │  • Maintenance                                                   │   │
│  │  • Monitoring                                                    │   │
│  │  • Security patches                                              │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## System Design Concepts

Before diving in, let's understand key concepts that every developer should know.

### Concept 1: High Availability (HA)

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    HIGH AVAILABILITY (HA)                                │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  WHAT: System continues operating when components fail                  │
│                                                                         │
│  HOW Cloud SQL achieves HA:                                             │
│  ─────────────────────────                                              │
│                                                                         │
│       Zone A                      Zone B                                │
│  ┌─────────────────┐         ┌─────────────────┐                       │
│  │    PRIMARY      │─────────│    STANDBY      │                       │
│  │    Instance     │  Sync   │    Instance     │                       │
│  │   (Active)      │ Replica │   (Passive)     │                       │
│  └────────┬────────┘         └────────┬────────┘                       │
│           │                           │                                │
│           ▼                           ▼                                │
│  ┌─────────────────┐         ┌─────────────────┐                       │
│  │   Disk (SSD)    │         │   Disk (SSD)    │                       │
│  └─────────────────┘         └─────────────────┘                       │
│                                                                         │
│  If Primary fails:                                                      │
│  1. Automatic failover (~60 seconds)                                    │
│  2. Standby becomes Primary                                             │
│  3. Same IP address maintained                                          │
│  4. Application reconnects automatically                                │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### Concept 2: Read Replicas

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    READ REPLICAS                                         │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  WHAT: Copies of database that handle read queries                      │
│  WHY: Scale read-heavy workloads                                        │
│                                                                         │
│                    Application                                          │
│                         │                                               │
│          ┌──────────────┼──────────────┐                               │
│          ▼              ▼              ▼                               │
│       Writes         Reads          Reads                              │
│          │              │              │                               │
│          ▼              ▼              ▼                               │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐                       │
│  │   PRIMARY   │ │  REPLICA 1  │ │  REPLICA 2  │                       │
│  │   (R/W)     │ │   (R only)  │ │   (R only)  │                       │
│  └──────┬──────┘ └──────┬──────┘ └──────┬──────┘                       │
│         │               ▲              ▲                               │
│         └───────────────┴──────────────┘                               │
│              Async Replication                                         │
│                                                                         │
│  Use Case for RadioDesignz:                                             │
│  • Primary: All writes (create project, update task)                   │
│  • Replica 1: Dashboard queries (read-heavy)                           │
│  • Replica 2: Analytics/Reporting                                      │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### Concept 3: Connection Pooling

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    CONNECTION POOLING                                    │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  PROBLEM: Each DB connection uses memory (~5-10MB)                      │
│  - 1000 users = 1000 connections = ~10GB RAM (expensive!)               │
│                                                                         │
│  SOLUTION: Connection Pool (reuse connections)                          │
│                                                                         │
│  WITHOUT Pool:                     WITH Pool:                           │
│  ──────────────                    ─────────                            │
│                                                                         │
│  User 1 ─────► Conn 1 ──┐         User 1 ──┐                           │
│  User 2 ─────► Conn 2 ──┤         User 2 ──┤         ┌─────┐           │
│  User 3 ─────► Conn 3 ──┼──► DB   User 3 ──┼──► Pool ├─────┤──► DB     │
│  ...                    │         ...      │    (20) └─────┘           │
│  User 1000 ─► Conn 1000─┘         User 1000┘                           │
│                                                                         │
│  1000 connections                 20 connections (reused)              │
│                                                                         │
│  Tools:                                                                 │
│  • PgBouncer (PostgreSQL)                                              │
│  • Prisma Pool (built-in)                                              │
│  • Cloud SQL Proxy (manages connections)                               │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### Concept 4: IAM (Identity and Access Management)

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    IAM HIERARCHY                                         │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  WHO (Principal)      +      WHAT (Role)      =      Access             │
│  ────────────────           ────────────            ──────              │
│  • User (human)             • Viewer                • Can read          │
│  • Service Account          • Editor                • Can read/write    │
│    (application)            • Owner                 • Full control      │
│  • Group                    • Custom Role           • Specific perms    │
│                                                                         │
│                                                                         │
│  IAM Hierarchy:                                                         │
│  ──────────────                                                         │
│                                                                         │
│              ┌─────────────────────┐                                    │
│              │    Organization     │                                    │
│              │   (radiodesignz.io) │                                    │
│              └──────────┬──────────┘                                    │
│                         │                                               │
│              ┌──────────┴──────────┐                                    │
│              │       Folder        │                                    │
│              │   (Production)      │                                    │
│              └──────────┬──────────┘                                    │
│                         │                                               │
│         ┌───────────────┼───────────────┐                              │
│         ▼               ▼               ▼                              │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐                        │
│  │  Project   │  │  Project   │  │  Project   │                        │
│  │   (prod)   │  │  (staging) │  │   (dev)    │                        │
│  └────────────┘  └────────────┘  └────────────┘                        │
│         │                                                               │
│         ▼                                                               │
│  Resources (Cloud SQL, Storage, etc.)                                   │
│                                                                         │
│  Permissions INHERIT downward                                           │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### Concept 5: Service Accounts

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    SERVICE ACCOUNTS                                      │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  WHAT: Non-human identity for applications                              │
│  WHY: Applications need credentials to access GCP resources             │
│                                                                         │
│  User Account (Human):                                                  │
│  ─────────────────────                                                  │
│  • Logs in with email/password                                          │
│  • Has 2FA                                                              │
│  • Interactive sessions                                                 │
│                                                                         │
│  Service Account (Application):                                         │
│  ──────────────────────────────                                         │
│  • Uses JSON key file (credentials)                                     │
│  • No password/2FA                                                      │
│  • Automated/programmatic access                                        │
│                                                                         │
│  Format: {name}@{project-id}.iam.gserviceaccount.com                   │
│  Example: api-backend@radiodesignz-prod.iam.gserviceaccount.com        │
│                                                                         │
│                                                                         │
│  Best Practice - Multiple Service Accounts:                             │
│  ──────────────────────────────────────────                             │
│                                                                         │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐         │
│  │  api-backend    │  │  file-service   │  │  messaging-svc  │         │
│  ├─────────────────┤  ├─────────────────┤  ├─────────────────┤         │
│  │ • Cloud SQL     │  │ • Cloud Storage │  │ • Pub/Sub       │         │
│  │ • Redis         │  │ • Cloud CDN     │  │ • Redis         │         │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘         │
│                                                                         │
│  WHY: Principle of Least Privilege                                      │
│  If one key is compromised, damage is limited                          │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## GCP Project Setup

### Step 1: Create a Google Cloud Account

1. Go to [https://cloud.google.com](https://cloud.google.com)
2. Click "Get started for free"
3. Sign in with your Google account
4. Complete billing setup (free $300 credit for new accounts)

### Step 2: Create a New Project

**Option A: Using Console (Web UI)**

1. Go to [GCP Console](https://console.cloud.google.com)
2. Click the project dropdown (top left)
3. Click "NEW PROJECT"
4. Enter details:
   - **Project name**: `radiodesignz-prod`
   - **Project ID**: `radiodesignz-prod` (auto-generated, can customize)
   - **Organization**: Select your organization (or "No organization")
   - **Location**: Select folder or organization
5. Click "CREATE"

**Option B: Using gcloud CLI**

```bash
# Login to Google Cloud
gcloud auth login

# Create new project
gcloud projects create radiodesignz-prod \
    --name="RadioDesignz Production" \
    --set-as-default

# Verify project was created
gcloud projects describe radiodesignz-prod

# Set as default project
gcloud config set project radiodesignz-prod
```

### Step 3: Link Billing Account

```bash
# List billing accounts
gcloud billing accounts list

# Link billing to project
gcloud billing projects link radiodesignz-prod \
    --billing-account=XXXXXX-XXXXXX-XXXXXX
```

Or via Console:
1. Go to Billing → Manage billing accounts
2. Click on your billing account
3. Click "ADD PROJECT"
4. Select `radiodesignz-prod`

---

## Enabling Required APIs

### What are APIs in GCP?

APIs are "switches" that enable GCP services. By default, most APIs are disabled. You must enable them before use.

### Required APIs for RadioDesignz

| API | Purpose |
|-----|---------|
| `sqladmin.googleapis.com` | Cloud SQL Admin API |
| `sql-component.googleapis.com` | Cloud SQL |
| `compute.googleapis.com` | Compute Engine (for networking) |
| `servicenetworking.googleapis.com` | Private networking |
| `cloudresourcemanager.googleapis.com` | Resource management |
| `iam.googleapis.com` | Identity and Access Management |
| `secretmanager.googleapis.com` | Secret Manager (for credentials) |
| `storage.googleapis.com` | Cloud Storage |
| `redis.googleapis.com` | Memorystore (Redis) |

### Enable APIs via CLI

```bash
# Enable all required APIs at once
gcloud services enable \
    sqladmin.googleapis.com \
    sql-component.googleapis.com \
    compute.googleapis.com \
    servicenetworking.googleapis.com \
    cloudresourcemanager.googleapis.com \
    iam.googleapis.com \
    secretmanager.googleapis.com \
    storage.googleapis.com \
    redis.googleapis.com

# Verify enabled APIs
gcloud services list --enabled
```

### Enable APIs via Console

1. Go to APIs & Services → Library
2. Search for each API
3. Click on it
4. Click "ENABLE"

---

## Service Accounts & IAM

### Understanding Permission Hierarchy for RadioDesignz

```
┌─────────────────────────────────────────────────────────────────────────┐
│                RADIODESIGNZ SERVICE ACCOUNT ARCHITECTURE                 │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                                                                         │
│  Service Account: radiodesignz-api-backend                              │
│  ────────────────────────────────────────                               │
│  Purpose: Main API backend (NestJS)                                     │
│  Permissions:                                                           │
│    • Cloud SQL Client (connect to database)                             │
│    • Cloud SQL Instance User (manage connections)                       │
│    • Secret Manager Secret Accessor (read secrets)                      │
│    • Logging Writer (write logs)                                        │
│                                                                         │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  Service Account: radiodesignz-file-service                             │
│  ──────────────────────────────────────────                             │
│  Purpose: File upload/download service                                  │
│  Permissions:                                                           │
│    • Storage Object Admin (upload/download files)                       │
│    • Cloud SQL Client (store file metadata)                             │
│                                                                         │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  Service Account: radiodesignz-messaging                                │
│  ─────────────────────────────────────                                  │
│  Purpose: Phoenix messaging service                                     │
│  Permissions:                                                           │
│    • Pub/Sub Publisher                                                  │
│    • Pub/Sub Subscriber                                                 │
│    • Cloud SQL Client                                                   │
│                                                                         │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  Service Account: radiodesignz-cloud-run                                │
│  ─────────────────────────────────────                                  │
│  Purpose: Cloud Run deployment                                          │
│  Permissions:                                                           │
│    • Cloud Run Invoker                                                  │
│    • Cloud SQL Client                                                   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### Step 1: Create Service Accounts

```bash
# Set project ID variable
export PROJECT_ID="radiodesignz-prod"

# Create API Backend Service Account
gcloud iam service-accounts create radiodesignz-api-backend \
    --display-name="RadioDesignz API Backend" \
    --description="Service account for main API backend"

# Create File Service Account
gcloud iam service-accounts create radiodesignz-file-service \
    --display-name="RadioDesignz File Service" \
    --description="Service account for file upload/download"

# Create Messaging Service Account
gcloud iam service-accounts create radiodesignz-messaging \
    --display-name="RadioDesignz Messaging" \
    --description="Service account for Phoenix messaging"

# List service accounts to verify
gcloud iam service-accounts list
```

### Step 2: Assign Roles to Service Accounts

```bash
# ─────────────────────────────────────────────────────────────────────────
# API Backend Service Account Permissions
# ─────────────────────────────────────────────────────────────────────────

# Cloud SQL Client - connect to Cloud SQL
gcloud projects add-iam-policy-binding $PROJECT_ID \
    --member="serviceAccount:radiodesignz-api-backend@${PROJECT_ID}.iam.gserviceaccount.com" \
    --role="roles/cloudsql.client"

# Cloud SQL Instance User - create/manage database users
gcloud projects add-iam-policy-binding $PROJECT_ID \
    --member="serviceAccount:radiodesignz-api-backend@${PROJECT_ID}.iam.gserviceaccount.com" \
    --role="roles/cloudsql.instanceUser"

# Secret Manager Accessor - read secrets (DB password, API keys)
gcloud projects add-iam-policy-binding $PROJECT_ID \
    --member="serviceAccount:radiodesignz-api-backend@${PROJECT_ID}.iam.gserviceaccount.com" \
    --role="roles/secretmanager.secretAccessor"

# Logging Writer - write application logs
gcloud projects add-iam-policy-binding $PROJECT_ID \
    --member="serviceAccount:radiodesignz-api-backend@${PROJECT_ID}.iam.gserviceaccount.com" \
    --role="roles/logging.logWriter"

# ─────────────────────────────────────────────────────────────────────────
# File Service Account Permissions
# ─────────────────────────────────────────────────────────────────────────

# Storage Object Admin - full access to Cloud Storage objects
gcloud projects add-iam-policy-binding $PROJECT_ID \
    --member="serviceAccount:radiodesignz-file-service@${PROJECT_ID}.iam.gserviceaccount.com" \
    --role="roles/storage.objectAdmin"

# Cloud SQL Client
gcloud projects add-iam-policy-binding $PROJECT_ID \
    --member="serviceAccount:radiodesignz-file-service@${PROJECT_ID}.iam.gserviceaccount.com" \
    --role="roles/cloudsql.client"

# ─────────────────────────────────────────────────────────────────────────
# Messaging Service Account Permissions
# ─────────────────────────────────────────────────────────────────────────

# Pub/Sub Publisher
gcloud projects add-iam-policy-binding $PROJECT_ID \
    --member="serviceAccount:radiodesignz-messaging@${PROJECT_ID}.iam.gserviceaccount.com" \
    --role="roles/pubsub.publisher"

# Pub/Sub Subscriber
gcloud projects add-iam-policy-binding $PROJECT_ID \
    --member="serviceAccount:radiodesignz-messaging@${PROJECT_ID}.iam.gserviceaccount.com" \
    --role="roles/pubsub.subscriber"

# Cloud SQL Client
gcloud projects add-iam-policy-binding $PROJECT_ID \
    --member="serviceAccount:radiodesignz-messaging@${PROJECT_ID}.iam.gserviceaccount.com" \
    --role="roles/cloudsql.client"
```

### Step 3: Create and Download JSON Key

```bash
# Create directory for keys (DO NOT COMMIT TO GIT!)
mkdir -p ~/radiodesignz-keys

# Generate key for API Backend
gcloud iam service-accounts keys create ~/radiodesignz-keys/api-backend-key.json \
    --iam-account=radiodesignz-api-backend@${PROJECT_ID}.iam.gserviceaccount.com

# Generate key for File Service
gcloud iam service-accounts keys create ~/radiodesignz-keys/file-service-key.json \
    --iam-account=radiodesignz-file-service@${PROJECT_ID}.iam.gserviceaccount.com

# Generate key for Messaging Service
gcloud iam service-accounts keys create ~/radiodesignz-keys/messaging-key.json \
    --iam-account=radiodesignz-messaging@${PROJECT_ID}.iam.gserviceaccount.com

# List keys to verify
ls -la ~/radiodesignz-keys/
```

### JSON Key File Structure

```json
{
  "type": "service_account",
  "project_id": "radiodesignz-prod",
  "private_key_id": "abc123...",
  "private_key": "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n",
  "client_email": "radiodesignz-api-backend@radiodesignz-prod.iam.gserviceaccount.com",
  "client_id": "123456789",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "https://www.googleapis.com/robot/v1/metadata/x509/..."
}
```

> ⚠️ **SECURITY WARNING**: Never commit JSON keys to Git! Add to `.gitignore`:
> ```
> # GCP Service Account Keys
> *-key.json
> *.key.json
> serviceAccountKey.json
> ```

---

## Creating Cloud SQL Instance

### Step 1: Configure Private IP (Recommended)

Private IP is more secure than public IP because traffic stays within Google's network.

```bash
# Create a VPC network (if not using default)
gcloud compute networks create radiodesignz-network \
    --subnet-mode=auto

# Allocate IP range for Cloud SQL
gcloud compute addresses create google-managed-services-radiodesignz \
    --global \
    --purpose=VPC_PEERING \
    --prefix-length=16 \
    --network=radiodesignz-network

# Create private connection
gcloud services vpc-peerings connect \
    --service=servicenetworking.googleapis.com \
    --ranges=google-managed-services-radiodesignz \
    --network=radiodesignz-network
```

### Step 2: Create Cloud SQL Instance

**Option A: Using gcloud CLI (Recommended)**

```bash
# Create PostgreSQL instance
gcloud sql instances create radiodesignz-db \
    --database-version=POSTGRES_15 \
    --tier=db-custom-4-16384 \
    --region=us-central1 \
    --availability-type=REGIONAL \
    --storage-type=SSD \
    --storage-size=100GB \
    --storage-auto-increase \
    --backup-start-time=03:00 \
    --enable-point-in-time-recovery \
    --retained-backups-count=7 \
    --retained-transaction-log-days=7 \
    --maintenance-window-day=SUN \
    --maintenance-window-hour=05 \
    --network=projects/${PROJECT_ID}/global/networks/radiodesignz-network \
    --no-assign-ip \
    --database-flags=\
max_connections=500,\
log_checkpoints=on,\
log_connections=on,\
log_disconnections=on,\
log_lock_waits=on

# This will take 5-10 minutes
# Check status
gcloud sql instances describe radiodesignz-db
```

**Understanding the Flags:**

| Flag | Value | Explanation |
|------|-------|-------------|
| `--database-version` | POSTGRES_15 | PostgreSQL version 15 |
| `--tier` | db-custom-4-16384 | 4 vCPUs, 16GB RAM |
| `--region` | us-central1 | Geographic location |
| `--availability-type` | REGIONAL | High availability (HA) enabled |
| `--storage-type` | SSD | Fast SSD storage |
| `--storage-size` | 100GB | Initial disk size |
| `--storage-auto-increase` | - | Auto-expand disk when full |
| `--backup-start-time` | 03:00 | Daily backup at 3 AM UTC |
| `--enable-point-in-time-recovery` | - | Can restore to any point in time |
| `--no-assign-ip` | - | No public IP (more secure) |

### Step 3: Set Root Password

```bash
# Set password for default 'postgres' user
gcloud sql users set-password postgres \
    --instance=radiodesignz-db \
    --password="YOUR_SECURE_PASSWORD_HERE"

# Store password in Secret Manager (recommended)
echo -n "YOUR_SECURE_PASSWORD_HERE" | \
    gcloud secrets create radiodesignz-db-password --data-file=-
```

### Step 4: Create Database

```bash
# Create application database
gcloud sql databases create radiodesignz \
    --instance=radiodesignz-db \
    --charset=UTF8 \
    --collation=en_US.UTF8
```

### Step 5: Create Application User

```bash
# Create application user (not root!)
gcloud sql users create radiodesignz_app \
    --instance=radiodesignz-db \
    --password="APP_USER_PASSWORD_HERE"

# Store in Secret Manager
echo -n "APP_USER_PASSWORD_HERE" | \
    gcloud secrets create radiodesignz-app-db-password --data-file=-
```

### Step 6: Verify Instance

```bash
# Get instance details
gcloud sql instances describe radiodesignz-db --format="yaml"

# Get connection name (needed for Cloud SQL Proxy)
gcloud sql instances describe radiodesignz-db --format="value(connectionName)"
# Output: radiodesignz-prod:us-central1:radiodesignz-db
```

---

## Database Configuration

### Instance Tiers Comparison

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    CLOUD SQL TIER COMPARISON                            │
├────────────────┬──────────┬──────────┬──────────────┬──────────────────┤
│ Tier           │ vCPUs    │ RAM      │ Monthly Cost │ Use Case         │
├────────────────┼──────────┼──────────┼──────────────┼──────────────────┤
│ db-f1-micro    │ Shared   │ 0.6 GB   │ ~$10         │ Development      │
│ db-g1-small    │ Shared   │ 1.7 GB   │ ~$30         │ Small projects   │
│ db-custom-1-3840│ 1       │ 3.75 GB  │ ~$50         │ Light production │
│ db-custom-2-7680│ 2       │ 7.5 GB   │ ~$100        │ Medium workload  │
│ db-custom-4-16384│ 4      │ 16 GB    │ ~$200        │ Production ✓     │
│ db-custom-8-32768│ 8      │ 32 GB    │ ~$400        │ High traffic     │
│ db-custom-16-65536│ 16    │ 64 GB    │ ~$800        │ Enterprise       │
└────────────────┴──────────┴──────────┴──────────────┴──────────────────┘
```

### Recommended Configuration for RadioDesignz

```yaml
# Production Configuration
Instance Name: radiodesignz-db
Database Version: PostgreSQL 15
Region: us-central1 (or nearest to your users)
Availability: Regional (HA with automatic failover)

Machine Type: db-custom-4-16384
  - vCPUs: 4
  - Memory: 16 GB

Storage:
  Type: SSD
  Size: 100 GB (auto-increase enabled)
  IOPS: ~6000 (SSD provides 3 IOPS/GB)

Backup:
  Automated: Yes, daily at 3 AM
  Point-in-time Recovery: Enabled
  Retention: 7 backups, 7 days transaction logs

Maintenance:
  Window: Sunday 5:00-6:00 AM
  Auto-restart: Enabled

Network:
  Private IP: Yes
  Public IP: No (security)

Flags:
  max_connections: 500
  shared_buffers: 4GB (25% of RAM)
  work_mem: 32MB
  maintenance_work_mem: 512MB
  effective_cache_size: 12GB (75% of RAM)
```

---

## Connection Methods

### Method 1: Cloud SQL Proxy (Recommended)

The Cloud SQL Proxy provides secure connections without IP whitelisting.

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    CLOUD SQL PROXY ARCHITECTURE                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  Your Application                                                       │
│       │                                                                 │
│       │ localhost:5432                                                  │
│       ▼                                                                 │
│  ┌─────────────────────────────────────────┐                           │
│  │          Cloud SQL Proxy                 │                           │
│  │  ─────────────────────────────────────  │                           │
│  │  • Runs locally or as sidecar           │                           │
│  │  • Authenticates with service account   │                           │
│  │  • Creates encrypted tunnel             │                           │
│  │  • Handles connection pooling           │                           │
│  └────────────────────┬────────────────────┘                           │
│                       │                                                 │
│                       │ Encrypted tunnel                               │
│                       │ (IAM authenticated)                            │
│                       ▼                                                 │
│  ┌─────────────────────────────────────────┐                           │
│  │           Cloud SQL Instance            │                           │
│  └─────────────────────────────────────────┘                           │
│                                                                         │
│  Benefits:                                                              │
│  • No IP whitelisting needed                                           │
│  • Automatic encryption                                                │
│  • IAM-based authentication                                            │
│  • Works with private IP instances                                     │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

**Install Cloud SQL Proxy:**

```bash
# Windows (PowerShell)
Invoke-WebRequest -Uri "https://storage.googleapis.com/cloud-sql-connectors/cloud-sql-proxy/v2.8.0/cloud-sql-proxy.x64.exe" -OutFile "cloud-sql-proxy.exe"

# macOS
curl -o cloud-sql-proxy https://storage.googleapis.com/cloud-sql-connectors/cloud-sql-proxy/v2.8.0/cloud-sql-proxy.darwin.amd64
chmod +x cloud-sql-proxy

# Linux
curl -o cloud-sql-proxy https://storage.googleapis.com/cloud-sql-connectors/cloud-sql-proxy/v2.8.0/cloud-sql-proxy.linux.amd64
chmod +x cloud-sql-proxy
```

**Run Cloud SQL Proxy:**

```bash
# Get your connection name
CONNECTION_NAME=$(gcloud sql instances describe radiodesignz-db --format="value(connectionName)")
echo $CONNECTION_NAME
# Output: radiodesignz-prod:us-central1:radiodesignz-db

# Run proxy with service account key
./cloud-sql-proxy \
    --credentials-file=~/radiodesignz-keys/api-backend-key.json \
    --port=5432 \
    $CONNECTION_NAME

# Now connect via localhost:5432
psql "host=localhost port=5432 dbname=radiodesignz user=radiodesignz_app"
```

### Method 2: Private IP (From Cloud Run/GKE)

```bash
# Get private IP of Cloud SQL
gcloud sql instances describe radiodesignz-db \
    --format="value(ipAddresses.ipAddress)"

# Connection string for private IP
DATABASE_URL="postgresql://radiodesignz_app:PASSWORD@PRIVATE_IP:5432/radiodesignz"
```

### Method 3: Public IP (Not Recommended for Production)

```bash
# Enable public IP (only for development)
gcloud sql instances patch radiodesignz-db \
    --assign-ip

# Get public IP
gcloud sql instances describe radiodesignz-db \
    --format="value(ipAddresses[0].ipAddress)"

# Add your IP to authorized networks
gcloud sql instances patch radiodesignz-db \
    --authorized-networks=YOUR_IP/32
```

---

## Security Best Practices

### 1. Network Security

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    NETWORK SECURITY CHECKLIST                            │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ✓ Use Private IP only (no public IP)                                  │
│  ✓ Enable VPC peering for Cloud SQL                                    │
│  ✓ Use Cloud SQL Proxy for external connections                        │
│  ✓ Never whitelist 0.0.0.0/0 (all IPs)                                │
│  ✓ Enable SSL/TLS for all connections                                  │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### 2. Enable SSL/TLS

```bash
# Require SSL for all connections
gcloud sql instances patch radiodesignz-db \
    --require-ssl

# Download server certificate
gcloud sql instances describe radiodesignz-db \
    --format="value(serverCaCert.cert)" > server-ca.pem

# Create client certificate
gcloud sql ssl client-certs create radiodesignz-client \
    --instance=radiodesignz-db

# Download client certificate and key
gcloud sql ssl client-certs describe radiodesignz-client \
    --instance=radiodesignz-db \
    --format="value(cert)" > client-cert.pem

gcloud sql ssl client-certs describe radiodesignz-client \
    --instance=radiodesignz-db \
    --format="value(privateKey)" > client-key.pem
```

### 3. Use Secret Manager for Credentials

```bash
# Create secrets
echo -n "DATABASE_PASSWORD" | gcloud secrets create db-password --data-file=-
echo -n "postgresql://user:pass@host/db" | gcloud secrets create database-url --data-file=-

# Access secret in application
gcloud secrets versions access latest --secret=db-password

# Grant service account access to secret
gcloud secrets add-iam-policy-binding db-password \
    --member="serviceAccount:radiodesignz-api-backend@${PROJECT_ID}.iam.gserviceaccount.com" \
    --role="roles/secretmanager.secretAccessor"
```

### 4. Database User Best Practices

```sql
-- Create application user with limited permissions
CREATE USER radiodesignz_app WITH PASSWORD 'secure_password';

-- Grant only necessary permissions
GRANT CONNECT ON DATABASE radiodesignz TO radiodesignz_app;
GRANT USAGE ON SCHEMA public TO radiodesignz_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO radiodesignz_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO radiodesignz_app;

-- For migrations, create a separate user
CREATE USER radiodesignz_migrate WITH PASSWORD 'migrate_password';
GRANT ALL PRIVILEGES ON DATABASE radiodesignz TO radiodesignz_migrate;
```

---

## Connecting from Application

### NestJS / Node.js with Prisma

**1. Install Dependencies**

```bash
npm install @prisma/client prisma
npm install @google-cloud/secret-manager
```

**2. Configure Prisma Schema**

```prisma
// prisma/schema.prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

// Your models here...
model User {
  id        String   @id @default(uuid())
  email     String   @unique
  name      String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

**3. Environment Configuration**

```bash
# .env (local development with Cloud SQL Proxy)
DATABASE_URL="postgresql://radiodesignz_app:PASSWORD@localhost:5432/radiodesignz?schema=public"

# For Cloud Run (using Unix socket)
DATABASE_URL="postgresql://radiodesignz_app:PASSWORD@localhost/radiodesignz?host=/cloudsql/radiodesignz-prod:us-central1:radiodesignz-db"
```

**4. Initialize Prisma**

```bash
# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate dev --name init

# Deploy migrations (production)
npx prisma migrate deploy
```

**5. NestJS Database Module**

```typescript
// src/database/database.module.ts
import { Module, Global } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class DatabaseModule {}
```

```typescript
// src/database/prisma.service.ts
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor() {
    super({
      log: ['query', 'info', 'warn', 'error'],
      datasources: {
        db: {
          url: process.env.DATABASE_URL,
        },
      },
    });
  }

  async onModuleInit() {
    await this.$connect();
    console.log('Database connected');
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
```

**6. Cloud Run Deployment with Cloud SQL**

```yaml
# cloudbuild.yaml
steps:
  # Build the container
  - name: 'gcr.io/cloud-builders/docker'
    args: ['build', '-t', 'gcr.io/$PROJECT_ID/radiodesignz-api:$COMMIT_SHA', '.']
  
  # Push to Container Registry
  - name: 'gcr.io/cloud-builders/docker'
    args: ['push', 'gcr.io/$PROJECT_ID/radiodesignz-api:$COMMIT_SHA']
  
  # Deploy to Cloud Run
  - name: 'gcr.io/google.com/cloudsdktool/cloud-sdk'
    entrypoint: gcloud
    args:
      - 'run'
      - 'deploy'
      - 'radiodesignz-api'
      - '--image=gcr.io/$PROJECT_ID/radiodesignz-api:$COMMIT_SHA'
      - '--region=us-central1'
      - '--platform=managed'
      - '--add-cloudsql-instances=$PROJECT_ID:us-central1:radiodesignz-db'
      - '--service-account=radiodesignz-api-backend@$PROJECT_ID.iam.gserviceaccount.com'
      - '--set-env-vars=NODE_ENV=production'
      - '--set-secrets=DATABASE_URL=database-url:latest'
```

---

## Monitoring & Maintenance

### Cloud SQL Monitoring Dashboard

```bash
# View instance metrics
gcloud sql instances describe radiodesignz-db --format="yaml(settings.databaseFlags)"

# Check CPU usage
gcloud monitoring read "resource.type=\"cloudsql_database\" AND metric.type=\"cloudsql.googleapis.com/database/cpu/utilization\"" \
    --filter="resource.labels.database_id=\"radiodesignz-prod:radiodesignz-db\"" \
    --format=json
```

### Key Metrics to Monitor

| Metric | Warning Threshold | Critical Threshold |
|--------|-------------------|-------------------|
| CPU Utilization | >70% | >90% |
| Memory Utilization | >80% | >95% |
| Disk Utilization | >70% | >85% |
| Active Connections | >80% of max | >95% of max |
| Replication Lag | >10 seconds | >60 seconds |

### Set Up Alerts

```bash
# Create alert policy for high CPU
gcloud alpha monitoring policies create \
    --display-name="Cloud SQL High CPU" \
    --condition-display-name="CPU > 80%" \
    --condition-filter="resource.type=\"cloudsql_database\" AND metric.type=\"cloudsql.googleapis.com/database/cpu/utilization\"" \
    --condition-threshold-value=0.8 \
    --condition-threshold-duration=300s \
    --notification-channels=YOUR_NOTIFICATION_CHANNEL_ID
```

### Backup Management

```bash
# List backups
gcloud sql backups list --instance=radiodesignz-db

# Create on-demand backup
gcloud sql backups create --instance=radiodesignz-db

# Restore from backup
gcloud sql backups restore BACKUP_ID \
    --restore-instance=radiodesignz-db \
    --backup-instance=radiodesignz-db
```

---

## Cost Optimization

### Cost Breakdown

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    MONTHLY COST ESTIMATE                                 │
│                    (db-custom-4-16384, us-central1)                     │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  Instance (HA enabled):                                                 │
│    Primary: $0.0825/vCPU/hr × 4 × 730hr = $240.90                      │
│    RAM: $0.0140/GB/hr × 16GB × 730hr = $163.52                         │
│    HA Standby (same cost): $404.42                                      │
│                                                                         │
│  Storage (SSD, 100GB):                                                  │
│    $0.170/GB/month × 100GB = $17.00                                     │
│    HA Replication: $17.00                                               │
│                                                                         │
│  Backups (100GB average):                                               │
│    $0.080/GB/month × 100GB = $8.00                                      │
│                                                                         │
│  Network Egress:                                                        │
│    Private IP (within region): FREE                                     │
│    Cross-region: ~$0.12/GB                                              │
│                                                                         │
│  ─────────────────────────────────────────────────────────────────────  │
│  TOTAL (Estimated): ~$850/month                                         │
│  ─────────────────────────────────────────────────────────────────────  │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### Cost Saving Tips

1. **Use Committed Use Discounts** (1 or 3 year commitment = 25-52% off)
2. **Right-size instances** (start small, scale up)
3. **Disable HA for development environments**
4. **Use read replicas instead of scaling primary**
5. **Set storage auto-increase limit**
6. **Clean up old backups**

```bash
# Disable HA for dev instance
gcloud sql instances patch radiodesignz-db-dev \
    --availability-type=ZONAL

# Set storage limit to prevent runaway costs
gcloud sql instances patch radiodesignz-db \
    --storage-auto-increase-limit=500GB
```

---

## Troubleshooting

### Common Issues and Solutions

#### Issue 1: Connection Refused

```bash
# Check if instance is running
gcloud sql instances describe radiodesignz-db --format="value(state)"

# Check authorized networks
gcloud sql instances describe radiodesignz-db --format="value(settings.ipConfiguration.authorizedNetworks)"

# Verify Cloud SQL Proxy is running
ps aux | grep cloud-sql-proxy
```

#### Issue 2: Authentication Failed

```bash
# Reset user password
gcloud sql users set-password radiodesignz_app \
    --instance=radiodesignz-db \
    --password="NEW_PASSWORD"

# Check service account permissions
gcloud projects get-iam-policy $PROJECT_ID \
    --filter="bindings.members:radiodesignz-api-backend"
```

#### Issue 3: Too Many Connections

```bash
# Check current connections
gcloud sql operations list --instance=radiodesignz-db

# Increase max_connections
gcloud sql instances patch radiodesignz-db \
    --database-flags=max_connections=1000
```

#### Issue 4: Slow Queries

```sql
-- Enable slow query logging
ALTER SYSTEM SET log_min_duration_statement = 1000; -- Log queries > 1 second

-- Check active queries
SELECT pid, now() - pg_stat_activity.query_start AS duration, query, state
FROM pg_stat_activity
WHERE (now() - pg_stat_activity.query_start) > interval '5 minutes';

-- Kill long-running query
SELECT pg_cancel_backend(PID);
```

---

## Quick Reference Commands

```bash
# ─────────────────────────────────────────────────────────────────────────
# CLOUD SQL CHEAT SHEET
# ─────────────────────────────────────────────────────────────────────────

# List all instances
gcloud sql instances list

# Describe instance
gcloud sql instances describe radiodesignz-db

# Connect via Cloud SQL Proxy
./cloud-sql-proxy --credentials-file=KEY.json --port=5432 CONNECTION_NAME

# Connect with psql
psql "host=localhost port=5432 dbname=radiodesignz user=radiodesignz_app"

# Create backup
gcloud sql backups create --instance=radiodesignz-db

# Restore backup
gcloud sql backups restore BACKUP_ID --restore-instance=radiodesignz-db

# View logs
gcloud logging read "resource.type=cloudsql_database AND resource.labels.database_id=radiodesignz-prod:radiodesignz-db" --limit=50

# Restart instance
gcloud sql instances restart radiodesignz-db

# Scale instance
gcloud sql instances patch radiodesignz-db --tier=db-custom-8-32768

# Enable/disable HA
gcloud sql instances patch radiodesignz-db --availability-type=REGIONAL
gcloud sql instances patch radiodesignz-db --availability-type=ZONAL
```

---

## Next Steps

After setting up Cloud SQL:

1. [ ] Run database migrations
2. [ ] Set up read replicas for scaling
3. [ ] Configure connection pooling (PgBouncer)
4. [ ] Set up monitoring alerts
5. [ ] Configure automated backups verification
6. [ ] Document disaster recovery procedures

---

## Related Documentation

| Document | Description |
|----------|-------------|
| [PROJECT_REQUIREMENTS.md](./PROJECT_REQUIREMENTS.md) | Project overview and requirements |
| [MESSAGING_ARCHITECTURE.md](./MESSAGING_ARCHITECTURE.md) | Messaging system architecture |
| [RBAC_PERMISSIONS.md](./RBAC_PERMISSIONS.md) | Role-based access control |

---

*Document Version: 1.0*  
*Last Updated: February 3, 2026*  
*Author: RadioDesignz Team*
