# EventSphere – Containerized Campus Event Platform

EventSphere is a minimal but production-ready full-stack campus event registration system. It features a React frontend, Node.js/Express backend, and MongoDB database, all fully containerized using Docker and served via an Nginx reverse proxy.

## 1. Architecture Diagram

```text
[ Internet / Public Access ]
          |
          | (Port 80)
          v
+-----------------------------+
|        Nginx Proxy          |
|    (eventsphere-nginx)      |
+-----------------------------+
          |
    +-----+-----+
    |           |
 (Route /)   (Route /api/)
    |           |
    v           v
+--------+  +-----------+
| Frontend|  |  Backend  |
| (React) |  | (Express) |
+--------+  +-----------+
                |
                v
            +---------+
            | MongoDB |
            +---------+
```

### Explaining the Architecture
*   **Public Access:** Only `Nginx` is exposed to the outside world on port `80`.
*   **Routing:** When a user visits `http://your-ip/`, Nginx routes the request to the React `frontend` serving static files. When the app makes a request to `http://your-ip/api/*`, Nginx intercepts it and routes it to the Node.js `backend`.
*   **Internal Network:** The `frontend`, `backend`, and `mongo` containers run inside an isolated Docker bridge network (`eventsphere-network`), invisible from the outside.

## 2. Port Mapping Table

| Service | Internal Docker Port | Host (Public) Port | Exposed to Internet? |
| :--- | :--- | :--- | :--- |
| Nginx Reverse Proxy | 80 | 80 | **Yes** (Only entrypoint) |
| React Frontend | 80 | None | No (Accessed via Nginx) |
| Node.js Backend | 5000 | None | No (Accessed via Nginx) |
| MongoDB Database | 27017 | None | No (Internal backend use) |

## 3. HTTP Routing Flow Explanation

1.  **Client Request:** A client sends an HTTP GET request to `http://domain.com/`.
2.  **Nginx proxy_pass (Frontend):** The `nginx.conf` catches the `/` location block. Nginx acts as a middleman, fetching content from `http://frontend:80` (the internal Docker hostname) and returning the React `index.html`.
3.  **API Call:** The React frontend executes JavaScript in the user's browser, sending an AJAX request to `/api/events`.
4.  **Nginx proxy_pass (Backend):** Because the URL starts with `/api/`, Nginx uses the specific `location /api/` block. It proxies the request to `http://backend:5000/api/events`.
5.  **Response:** Express returns JSON data back to Nginx, which relays it to the user's browser.

## 4. Docker Configuration Explanation

*   **Frontend Dockerfile:** Uses a two-stage build. Stage 1 (`build`) compiles the React source code into static files using `node`. Stage 2 copies those static files into an `nginx:alpine` image to serve them optimally.
*   **Backend Dockerfile:** Uses `node:alpine` for a tiny footprint. It installs dependencies and runs the Express server on port 5000.
*   **docker-compose.yml:** Orchestrates all four services. It defines the custom `eventsphere-network`. It uses a named volume `mongo-data` to ensure the database persists even if containers are destroyed. It explicitly sets `restart: always` so the app recovers automatically if the server reboots.

## 5. Nginx Reverse Proxy Explanation

The reverse proxy serves multiple critical purposes:
1.  **Unified Origin:** It allows both the frontend web pages and backend API to be accessed from the exact same IP and Port (80). This naturally eliminates Cross-Origin Resource Sharing (CORS) preflight errors in modern web browsers because they are no longer technically separate origins.
2.  **Security:** Nginx shields the application servers. We don't expose Node or Mongo directly to the internet.
3.  **Performance:** Nginx is highly optimized for serving the static files of the React frontend, much faster than Node.js would be.

## 6. Serverful vs Serverless Comparison

**Serverful Approach (EventSphere's architecture)**
*   **Concept:** Long-running processes (Node server, Mongo instance) waiting for requests.
*   **Pros:** Predictable performance (no cold starts), stateful connections (like WebSockets) are easy, full control over the environment (Docker).
*   **Cons:** You pay for the server 24/7 even if no one is using it, requires manual OS patching and Docker management.

**Serverless Approach (e.g., AWS Lambda, Vercel)**
*   **Concept:** Code only runs on-demand when a request hits. Database is often accessed via HTTP APIs rather than persistent TCP connections.
*   **Pros:** Scales infinitely to zero (you only pay for compute time used), zero server maintenance.
*   **Cons:** Slower initial response times ("cold starts"), harder to do background processing, vendor lock-in.

---

## 7. Deployment Steps (Linux VPS)

Follow these steps to deploy EventSphere onto a fresh Ubuntu/Debian Linux VPS:

1.  **Install Docker & Docker Compose**
    ```bash
    sudo apt update
    sudo apt install docker.io docker-compose -y
    sudo systemctl enable docker
    sudo systemctl start docker
    ```

2.  **Configure Firewall (UFW)**
    ```bash
    sudo ufw allow ssh
    sudo ufw allow 80/tcp
    sudo ufw enable
    # Denies all other incoming ports by default
    ```

3.  **Clone / Copy Project to Server**
    Transfer the `EventSphere` folder to the server.

4.  **Start Services**
    Navigate to the project root containing `docker-compose.yml` and run:
    ```bash
    cd EventSphere
    sudo docker-compose up --build -d
    ```

5.  **Verify Deployment**
    *   Check container status: `sudo docker-compose ps`
    *   Visit your server's Public IP address in a web browser: `http://YOUR_SERVER_IP/`

The application builds the React code, provisions the database, and starts the Nginx proxy automatically.
