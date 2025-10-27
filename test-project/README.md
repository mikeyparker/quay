# Quay Test Application

A simple Node.js test application for testing [Quay](https://github.com/thequay/quay) secrets management with local Docker deployment.

## What This Is

This is a minimal Express.js application designed to test Quay's secrets management capabilities in a local Docker environment. It demonstrates:

- Environment variable injection from Quay-managed secrets
- Local Docker deployment with Kamal
- Health checks and secret validation endpoints

## Prerequisites

- Docker and Docker Compose
- Node.js 18+ (for local development)
- [Kamal](https://kamal-deploy.org/) (for Kamal deployments)
- [Quay](https://github.com/thequay/quay) (for secrets management)

## Quick Start

### Option 1: Local Development (No Docker)

```bash
# Install dependencies
npm install

# Run the application
npm start
```

Visit http://localhost:3000 to see the application running.

### Option 2: Docker Compose (Recommended for Testing)

```bash
# Build and run with Docker Compose
docker-compose up --build

# Or run in detached mode
docker-compose up -d --build
```

Visit http://localhost:3000 to see the application running.

### Option 3: Kamal Local Deployment

For testing Kamal deployment to local Docker:

```bash
# Make sure SSH is enabled on your Mac
sudo systemsetup -setremotelogin on

# Build the application
kamal build

# Deploy to local Docker
kamal deploy
```

## Testing with Quay

This application is designed to work with Quay for secrets management:

### 1. Initialize Quay

```bash
# Initialize Quay in this project
quay init

# Generate encryption keys
quay secrets init
```

### 2. Store Secrets

```bash
# Store common secrets
quay secrets set APP_SECRET "my-super-secret-key-12345"
quay secrets set DB_PASSWORD "secure-database-password"
quay secrets set API_KEY "my-api-key-xyz789"

# Or store environment-specific secrets
quay secrets set --env production APP_SECRET "production-secret"
quay secrets set --env staging APP_SECRET "staging-secret"
```

### 3. Export Secrets for Deployment

```bash
# Export secrets to environment file
quay secrets export --env production > .env.production

# Or load directly into your shell
eval $(quay secrets export --env production)
```

### 4. Deploy with Secrets

```bash
# Deploy with Kamal (will use secrets from Quay)
kamal deploy
```

## API Endpoints

### GET /

Returns application status and loaded secrets (without values):

```json
{
  "message": "Quay Test Application",
  "environment": "development",
  "status": "running",
  "timestamp": "2025-10-10T...",
  "secrets_loaded": {
    "app_secret": "loaded",
    "db_password": "loaded",
    "api_key": "loaded"
  }
}
```

### GET /health

Health check endpoint:

```json
{
  "status": "healthy"
}
```

### GET /secrets-test

Validates that secrets are properly loaded from Quay:

```json
{
  "message": "Secrets validation",
  "secrets": {
    "APP_SECRET": true,
    "DB_PASSWORD": true,
    "API_KEY": true
  },
  "note": "true = loaded from Quay, false = using defaults"
}
```

## Environment Variables

The application uses these environment variables:

- `PORT` - Server port (default: 3000)
- `ENVIRONMENT` - Environment name (default: development)
- `APP_SECRET` - Application secret key (managed by Quay)
- `DB_PASSWORD` - Database password (managed by Quay)
- `API_KEY` - API key for external services (managed by Quay)

## Project Structure

```
.
├── server.js              # Express application
├── package.json           # Node.js dependencies
├── Dockerfile            # Docker image configuration
├── docker-compose.yml    # Docker Compose configuration
├── config/
│   └── deploy.yml        # Kamal deployment configuration
├── .env                  # Local environment variables
├── .env.example          # Example environment variables
└── README.md             # This file
```

## Testing Scenarios

### 1. Test Default Secrets

Run the application without Quay and verify defaults:

```bash
npm start
curl http://localhost:3000/secrets-test
```

Should show all secrets as `false` (using defaults).

### 2. Test Quay Integration

Initialize Quay, add secrets, export them, and run:

```bash
quay init
quay secrets init
quay secrets set APP_SECRET "test-123"
quay secrets set DB_PASSWORD "pass-456"
quay secrets set API_KEY "key-789"

# Export and run
eval $(quay secrets export)
npm start

# In another terminal
curl http://localhost:3000/secrets-test
```

Should show all secrets as `true` (loaded from Quay).

### 3. Test Docker Deployment

```bash
# Build and run with Docker Compose
docker-compose up --build

# Test in another terminal
curl http://localhost:3000
curl http://localhost:3000/secrets-test
```

### 4. Test Kamal Deployment

```bash
# Deploy with Kamal
kamal build
kamal deploy

# Test
curl http://localhost:3000
```

## Troubleshooting

### Port Already in Use

If port 3000 is already in use:

```bash
# Change PORT in .env
echo "PORT=3001" >> .env

# Or set it when running
PORT=3001 npm start
```

### Docker Build Issues

```bash
# Clean up Docker resources
docker-compose down -v
docker system prune -a

# Rebuild
docker-compose up --build
```

### Kamal SSH Issues

If Kamal can't SSH to localhost:

```bash
# Enable SSH on macOS
sudo systemsetup -setremotelogin on

# Test SSH connection
ssh localhost

# Check SSH configuration
cat ~/.ssh/config
```

## Next Steps

1. Test Quay's secret rotation feature
2. Add more environment-specific secrets
3. Test team sharing with multiple age keys
4. Integrate with actual database connections
5. Add automated tests

## License

MIT
