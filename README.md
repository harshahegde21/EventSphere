# 🚀 EventSphere – Containerized Campus Event Platform (AWS Docker Deployment)

EventSphere is a **production-ready full-stack campus event registration system** deployed on an AWS Ubuntu EC2 server.

The platform follows a containerized microservice-style architecture powered by Docker, consisting of:

- ⚛️ React (Vite) Frontend  
- 🟢 Node.js + Express Backend  
- 🍃 MongoDB Database  
- 🌐 Nginx Reverse Proxy (Single Public Entry Point)

This deployment demonstrates real-world **cloud-native and DevOps practices** used in scalable production systems.

---

## 🌍 Live Application

🔗 **Public URL:**  
👉 http://16.16.98.96/

API endpoints are routed via Nginx:

👉 http://16.16.98.96/api/

> ⚠️ Backend and MongoDB ports are NOT publicly exposed for security reasons.

---

# 🏗 1. System Architecture
[ Internet / Public Users ]
|
| HTTP (Port 80)
v
+-----------------------------+
| Nginx Reverse Proxy |
| (eventsphere-nginx) |
+-----------------------------+
|
+-----+-----+
| |
Route / Route /api/
| |
v v
+-----------+ +-------------+
| Frontend | | Backend |
| React+Vite| | Node/Express|
+-----------+ +-------------+
|
v
+----------+
| MongoDB |
+----------+

---

# 🔐 2. Architecture Explanation

## Public Access Layer

Only the **Nginx reverse proxy** container is exposed to the internet on **Port 80**.

Users access the system via:
http://16.16.98.96/


---
# 🔐 2. Architecture Explanation

## Public Access Layer

Only the **Nginx reverse proxy** container is exposed to the internet on **Port 80**.

Users access the system via:


Backend and MongoDB remain internal and isolated.

---

## 🔁 Reverse Proxy Routing Logic

| Request URL | Routed Service | Purpose |
|-------------|---------------|----------|
| `/` | Frontend (React) | Serves UI |
| `/api/*` | Backend (Express) | Handles API calls |

This unified origin design eliminates CORS issues.

---

## 🌐 Internal Docker Network

All containers operate inside a private Docker bridge network:


Internal communication:

- frontend ↔ backend  
- backend ↔ mongo  
- nginx ↔ frontend/backend  

These services are isolated from public internet exposure.

---

# 📊 3. Production Port Mapping

| Service | Internal Port | Public Port | Internet Exposure |
|----------|--------------|-------------|-------------------|
| Nginx Reverse Proxy | 80 | 80 | ✅ Yes |
| React Frontend | 80 | None | ❌ No |
| Node.js Backend | 5000 | None | ❌ No |
| MongoDB Database | 27017 | None | ❌ No |

Only **Port 80** is open via AWS Security Groups.

---

# 🔄 4. Complete HTTP Request Flow

### Step 1 – User Access
User opens: http://16.16.98.96/

### Step 2 – Nginx Gateway
Nginx receives request on Port 80.

### Step 3 – Frontend Serving
For `/` requests:

Static React files are served.

### Step 4 – API Handling
For API requests:

Nginx forwards to:
http://backend:5000/api/events


### Step 5 – Backend Processing
- Express processes request  
- MongoDB queried  
- JSON response returned  
- Nginx relays response to browser  

---

# 🐳 5. Docker Configuration

## Backend Dockerfile

- Based on `node:alpine`
- Installs dependencies
- Runs Express server on Port 5000
- Loads environment variables via `.env`
- Lightweight and production consistent

---

## Frontend Dockerfile (Multi-Stage Build)

### Stage 1
- Builds React Vite app using Node

### Stage 2
- Copies optimized static files into `nginx:alpine`
- Serves frontend via Nginx

### Benefits
- Smaller image size  
- Faster load time  
- Production-grade static serving  

---

## docker-compose.yml Role

Orchestrates:

- nginx  
- frontend  
- backend  
- mongo  

Features:

- Custom network (`eventsphere-network`)
- Persistent volume (`mongo-data`)
- `restart: always` (auto recovery)
- Service isolation

---

# 🌐 6. Nginx Reverse Proxy (Production Importance)

## 1️⃣ Unified Origin (CORS-Free)

Everything served from:

No CORS issues.

---

## 2️⃣ Security

- Backend API hidden from public access  
- MongoDB not exposed  
- Reduced attack surface  

---

## 3️⃣ Performance

- Optimized static file delivery  
- Supports compression & caching  
- Production-grade HTTP handling  

---

# ☁️ 7. Cloud Deployment Environment

Deployed on:

- AWS EC2 (Ubuntu 22.04)
- Docker Engine (v29+)
- Docker Compose Plugin (v2)
- Public IP: **16.16.98.96**

### Security Configuration

AWS Security Group Inbound Rules:

| Port | Purpose |
|------|---------|
| 22 | SSH |
| 80 | HTTP |

All other ports blocked.

---

# ⚖ 8. Serverful vs Serverless

## Serverful (Current Deployment)

**Concept:** Long-running containers on AWS EC2.

### Pros
- No cold start latency  
- Stable MongoDB connections  
- Full OS-level control  
- Real-time feature support  

### Cons
- 24/7 server cost  
- Manual maintenance  
- Manual scaling  

---

## Serverless (Alternative: AWS Lambda / Vercel)

### Pros
- Automatic scaling  
- Pay-per-use  
- No server management  

### Cons
- Cold starts  
- Hard persistent DB connections  
- Vendor lock-in  

EventSphere uses **Serverful architecture** for stability and control.

---

# 🚀 9. Deployment Steps (AWS Ubuntu)

## Step 1 – Install Docker

```bash
sudo apt update
sudo apt install docker.io docker-compose-plugin -y
sudo systemctl enable docker
sudo systemctl start docker


No CORS issues.

---

## 2️⃣ Security

- Backend API hidden from public access  
- MongoDB not exposed  
- Reduced attack surface  

---

## 3️⃣ Performance

- Optimized static file delivery  
- Supports compression & caching  
- Production-grade HTTP handling  

---

# ☁️ 7. Cloud Deployment Environment

Deployed on:

- AWS EC2 (Ubuntu 22.04)
- Docker Engine (v29+)
- Docker Compose Plugin (v2)
- Public IP: **16.16.98.96**

### Security Configuration

AWS Security Group Inbound Rules:

| Port | Purpose |
|------|---------|
| 22 | SSH |
| 80 | HTTP |

All other ports blocked.

---

# ⚖ 8. Serverful vs Serverless

## Serverful (Current Deployment)

**Concept:** Long-running containers on AWS EC2.

### Pros
- No cold start latency  
- Stable MongoDB connections  
- Full OS-level control  
- Real-time feature support  

### Cons
- 24/7 server cost  
- Manual maintenance  
- Manual scaling  

---

## Serverless (Alternative: AWS Lambda / Vercel)

### Pros
- Automatic scaling  
- Pay-per-use  
- No server management  

### Cons
- Cold starts  
- Hard persistent DB connections  
- Vendor lock-in  

EventSphere uses **Serverful architecture** for stability and control.

---

# 🚀 9. Deployment Steps (AWS Ubuntu)

## Step 1 – Install Docker

```bash
sudo apt update
sudo apt install docker.io docker-compose-plugin -y
sudo systemctl enable docker
sudo systemctl start docker

Step 2 – Configure Security

Allow:

Port 22 (SSH)

Port 80 (HTTP)

Step 3 – Clone Project
git clone <repository-url>
cd EventSphere
Step 4 – Build & Start
docker compose up --build -d
Step 5 – Verify
docker compose ps
docker ps
Step 6 – Access Application

Open:

http://16.16.98.96/

System automatically:

Builds frontend

Starts backend

Initializes MongoDB

Configures Nginx

Connects services via Docker network

📌 10. Final Technical Summary

EventSphere is deployed using a modern cloud-native container architecture:

☁️ Cloud Infrastructure: AWS EC2 (Ubuntu)

🐳 Containerization: Docker + Docker Compose

⚛️ Frontend: React (Vite) via Nginx

🟢 Backend: Node.js + Express REST API

🍃 Database: MongoDB (Persistent Volume)

🌐 Networking: Isolated Docker bridge network

🔐 Security: Reverse proxy + closed internal ports

🌍 Public Access: http://16.16.98.96/

This deployment model aligns with production architectures used in startups, SaaS platforms, and scalable enterprise systems.

👨‍💻 Author

Harsha Hegde
B.Tech CSE | Full Stack Developer
Backend & DevOps Focused
Hemanth Kumar 
B.Tech CSE | Fullstack Developer


---
