# 🚀 Deployment Guide — Student Registration System

This guide covers deploying the Student Registration System in **local**, **VPS/cloud**, and **production** environments.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Local Deployment](#local-deployment)
3. [Production Deployment (VPS / Cloud)](#production-deployment-vps--cloud)
4. [PM2 Process Management](#pm2-process-management)
5. [Nginx Reverse Proxy (Optional)](#nginx-reverse-proxy-optional)
6. [SSL / HTTPS with Let's Encrypt](#ssl--https-with-lets-encrypt)
7. [Environment Variables Reference](#environment-variables-reference)
8. [Database Management](#database-management)
9. [Troubleshooting](#troubleshooting)

---

## Prerequisites

| Requirement | Version | Install Link |
|---|---|---|
| Node.js | v18+ | https://nodejs.org/ |
| PostgreSQL | v14+ | https://postgresql.org/download/ |
| PM2 | Latest | `npm install -g pm2` |
| Git | Latest | https://git-scm.com/ |

---

## Local Deployment

### Step 1: Install Dependencies

```bash
cd "students_registration 2.0/backend"
npm install
```

### Step 2: Configure PostgreSQL

Ensure PostgreSQL is running, then create the database:

```bash
# Windows (PowerShell)
psql -U postgres -c "CREATE DATABASE students_registration_database;"

# Apply schema
psql -U postgres -d students_registration_database -f "../schema.sql"
```

### Step 3: Configure Environment

Edit `backend/.env` with your local settings:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_local_password
DB_NAME=students_registration_database
JWT_SECRET=change_this_to_a_random_string
JWT_EXPIRES_IN=24h
```

### Step 4: Verify Database Connection

```bash
cd ..
node test-db.js
```

Expected output: `Connected to the PostgreSQL database.`

### Step 5: Start the Server

**Development mode** (auto-restart on file changes):
```bash
cd backend
npx nodemon server.js
```

**Production mode** (with PM2):
```bash
cd "students_registration 2.0"
pm2 start ecosystem.config.js
```

### Step 6: Verify

Open **http://localhost:3000** in your browser.

Test the API:
```bash
curl http://localhost:3000/api
# Response: {"message":"Student Registration API is running"}
```

---

## Production Deployment (VPS / Cloud)

### Step 1: Provision a Server

Use any cloud provider (AWS EC2, DigitalOcean Droplet, Linode, Azure VM, etc.)

**Minimum specs:**
- 1 vCPU
- 1 GB RAM
- 25 GB Storage
- Ubuntu 22.04 LTS (recommended)

### Step 2: Install System Dependencies

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 20.x
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Install PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# Install PM2 globally
sudo npm install -g pm2

# Install Nginx (optional, for reverse proxy)
sudo apt install -y nginx
```

### Step 3: Set Up PostgreSQL

```bash
# Switch to postgres user
sudo -u postgres psql

# Inside psql:
CREATE USER app_user WITH PASSWORD 'strong_password_here';
CREATE DATABASE students_registration_database OWNER app_user;
GRANT ALL PRIVILEGES ON DATABASE students_registration_database TO app_user;
\q
```

Apply the schema:
```bash
sudo -u postgres psql -d students_registration_database -f /path/to/schema.sql
```

### Step 4: Deploy the Application

```bash
# Clone or upload your project
cd /var/www
git clone <repository-url> students-registration
cd students-registration

# Install dependencies
cd backend
npm install --production

# Configure environment
nano .env
```

Set production environment variables:
```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USER=app_user
DB_PASSWORD=strong_password_here
DB_NAME=students_registration_database
JWT_SECRET=generate_a_64_char_random_string_here
JWT_EXPIRES_IN=24h
```

> 💡 **Generate a strong JWT secret:**
> ```bash
> node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
> ```

### Step 5: Start with PM2

```bash
cd /var/www/students-registration
pm2 start ecosystem.config.js

# Save PM2 process list (survives reboots)
pm2 save

# Set PM2 to start on boot
pm2 startup
# Run the command it outputs
```

---

## PM2 Process Management

| Command | Description |
|---|---|
| `pm2 start ecosystem.config.js` | Start the application |
| `pm2 stop students-registration-system` | Stop the application |
| `pm2 restart students-registration-system` | Restart the application |
| `pm2 reload students-registration-system` | Zero-downtime reload |
| `pm2 delete students-registration-system` | Remove from PM2 |
| `pm2 logs` | View real-time logs |
| `pm2 logs --lines 100` | View last 100 log lines |
| `pm2 monit` | Open monitoring dashboard |
| `pm2 status` | View process status |
| `pm2 save` | Save current process list |
| `pm2 resurrect` | Restore saved processes |

---

## Nginx Reverse Proxy (Optional)

Create an Nginx configuration to serve the app on port 80/443:

```bash
sudo nano /etc/nginx/sites-available/students-registration
```

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable and restart:
```bash
sudo ln -s /etc/nginx/sites-available/students-registration /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

---

## SSL / HTTPS with Let's Encrypt

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Obtain and install certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renewal is set up automatically; test it with:
sudo certbot renew --dry-run
```

---

## Environment Variables Reference

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | No | `3000` | Server listening port |
| `DB_HOST` | Yes | — | PostgreSQL host |
| `DB_PORT` | No | `5432` | PostgreSQL port |
| `DB_USER` | Yes | — | PostgreSQL username |
| `DB_PASSWORD` | Yes | — | PostgreSQL password |
| `DB_NAME` | Yes | — | PostgreSQL database name |
| `JWT_SECRET` | Yes | — | Secret key for signing JWTs |
| `JWT_EXPIRES_IN` | No | `24h` | JWT token expiration time |
| `NODE_ENV` | No | `development` | Set to `production` in prod |

---

## Database Management

### Backup

```bash
# Full backup
pg_dump -U postgres -d students_registration_database > backup_$(date +%Y%m%d_%H%M%S).sql

# Compressed backup
pg_dump -U postgres -d students_registration_database | gzip > backup_$(date +%Y%m%d).sql.gz
```

### Restore

```bash
# From plain SQL
psql -U postgres -d students_registration_database < backup.sql

# From compressed
gunzip -c backup.sql.gz | psql -U postgres -d students_registration_database
```

### Reset Database

```bash
# Drop and recreate
psql -U postgres -c "DROP DATABASE IF EXISTS students_registration_database;"
psql -U postgres -c "CREATE DATABASE students_registration_database;"
psql -U postgres -d students_registration_database -f schema.sql
```

---

## Troubleshooting

### ❌ "ECONNREFUSED" — Cannot connect to database

```bash
# Check PostgreSQL is running
# Windows:
Get-Service postgresql*

# Linux:
sudo systemctl status postgresql

# Verify .env credentials match your PostgreSQL setup
node test-db.js
```

### ❌ Port 3000 already in use

```bash
# Windows — find and kill the process
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Linux
lsof -i :3000
kill -9 <PID>

# Or change PORT in .env
```

### ❌ PM2 process crashes immediately

```bash
# Check logs for error details
pm2 logs students-registration-system --lines 50

# Common causes:
# 1. Missing .env file — copy and configure
# 2. Database not running — start PostgreSQL
# 3. Missing node_modules — run `npm install` in backend/
```

### ❌ "JWT_SECRET is not defined"

Ensure your `.env` file is in the `backend/` directory and contains `JWT_SECRET`.

### ❌ Frontend not loading / 404 errors

The Express server serves static files from `../frontend` relative to `server.js`. Ensure the `frontend/` folder is at the same level as `backend/`.

```
project-root/
├── backend/    ← server.js is here
├── frontend/   ← static files served from here
```

### ❌ CORS errors in browser

The server uses the `cors` middleware. If you're running the frontend from a different origin, make sure CORS is configured correctly in `server.js`:

```javascript
app.use(cors({
  origin: 'http://yourdomain.com',
  credentials: true
}));
```

---

## 🔒 Security Checklist (Production)

- [ ] Change default admin password after first login
- [ ] Set a strong, unique `JWT_SECRET` (64+ characters)
- [ ] Use a dedicated PostgreSQL user (not `postgres`)
- [ ] Enable SSL/HTTPS with Let's Encrypt
- [ ] Set `NODE_ENV=production`
- [ ] Configure firewall (allow only ports 22, 80, 443)
- [ ] Keep `.env` out of version control (add to `.gitignore`)
- [ ] Set up automated database backups
- [ ] Keep dependencies updated (`npm audit fix`)
- [ ] Enable PM2 log rotation (`pm2 install pm2-logrotate`)

---

## 📋 Quick Deploy Cheat Sheet

```bash
# 1. Install deps
cd backend && npm install

# 2. Set up database
psql -U postgres -c "CREATE DATABASE students_registration_database;"
psql -U postgres -d students_registration_database -f ../schema.sql

# 3. Configure .env
cp .env.example .env   # edit with your values

# 4. Test connection
cd .. && node test-db.js

# 5. Start with PM2
pm2 start ecosystem.config.js
pm2 save
pm2 startup

# 6. Verify
curl http://localhost:3000/api
```

---

*Last updated: March 2026*
