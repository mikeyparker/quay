# Quay Deployment Workflow

Complete guide for deploying containerized applications with Quay - **simplified with `quay deploy`**.

## Overview

Quay handles the entire deployment lifecycle with a single command:

```bash
quay deploy <environment>
```

No more manual secret loading, no more remembering different deployment tools. Quay:
1. Loads common secrets
2. Merges environment-specific secrets (overrides common)
3. Selects the appropriate deployment tool
4. Executes the deployment

---

## Quick Start

### Initialize Quay

```bash
# One-time setup
../quay init
../quay secrets init

# Add secrets
../quay secrets set APP_SECRET "common-secret"
../quay secrets set --env staging APP_SECRET "staging-secret"
../quay secrets set --env production APP_SECRET "production-secret"
```

### Deploy Anywhere

```bash
../quay deploy local        # Local container with docker-compose
../quay deploy staging      # Staging servers with Kamal
../quay deploy production   # Production servers with Kamal
```

That's it! Quay handles everything.

---

## Stage 1: Local Development

Develop and test locally without containers.

### Setup

```bash
npm install
```

### Run Locally (without Docker)

```bash
# Load secrets and run
eval $(../quay secrets export)
npm start
```

### Test

```bash
curl http://localhost:3000
curl http://localhost:3000/secrets-test
```

---

## Stage 2: Local Container

Test the containerized version locally.

### Deploy

```bash
# One command - Quay handles everything!
../quay deploy local
```

What Quay does:
- ✅ Loads common secrets
- ✅ Exports them to .env
- ✅ Runs `docker-compose up --build`

### Test

```bash
curl http://localhost:3000
curl http://localhost:3000/secrets-test
```

### Cleanup

```bash
docker-compose down
```

### Options

```bash
../quay deploy local --build-only   # Just build, don't start
../quay deploy local --dry-run      # Preview what will happen
```

---

## Stage 3: Staging Environment

Deploy to staging servers.

### Setup Secrets

```bash
# Add staging-specific secrets (these override common)
../quay secrets set --env staging APP_SECRET "staging-secret"
../quay secrets set --env staging DB_PASSWORD "staging-db-pass"
../quay secrets set --env staging API_KEY "staging-api-key"
```

### Deploy

```bash
# One command!
../quay deploy staging
```

What Quay does:
- ✅ Loads common secrets
- ✅ Loads staging secrets (overrides common)
- ✅ Runs `kamal deploy -c config/deploy.staging.yml`

### Test

```bash
curl https://staging.example.com/health
curl https://staging.example.com/secrets-test
```

### Options

```bash
../quay deploy staging --build-only  # Build only
../quay deploy staging --dry-run     # Preview deployment
```

---

## Stage 4: Production Environment

Deploy to production servers.

### Setup Secrets

```bash
# Add production-specific secrets
../quay secrets set --env production APP_SECRET "production-secret"
../quay secrets set --env production DB_PASSWORD "production-db-pass"
../quay secrets set --env production API_KEY "production-api-key"
```

### Deploy

```bash
# One command!
../quay deploy production
```

What Quay does:
- ✅ Loads common secrets
- ✅ Loads production secrets (overrides common)
- ✅ Runs `kamal deploy -c config/deploy.production.yml`

### Test

```bash
curl https://example.com/health
curl https://example.com/secrets-test
```

### Options

```bash
../quay deploy production --dry-run  # Preview (recommended!)
../quay deploy production            # Actually deploy
```

---

## Complete Workflow Example

### From Scratch

```bash
# 1. Initialize
cd test-project
../quay init
../quay secrets init

# 2. Add common secrets
../quay secrets set APP_SECRET "common-secret"
../quay secrets set DB_PASSWORD "common-db-pass"
../quay secrets set API_KEY "common-api-key"

# 3. Add environment-specific secrets
../quay secrets set --env staging APP_SECRET "staging-secret"
../quay secrets set --env production APP_SECRET "production-secret"

# 4. Deploy everywhere!
../quay deploy local        # Test locally
../quay deploy staging      # Deploy to staging
../quay deploy production   # Deploy to production
```

---

## Secret Precedence

Secrets are merged with environment-specific overriding common:

### Example

```bash
# Common secrets (used everywhere)
../quay secrets set DB_PASSWORD "default-pass"
../quay secrets set API_KEY "common-key"

# Production overrides (only DB_PASSWORD)
../quay secrets set --env production DB_PASSWORD "secure-prod-pass"

# Result in production:
# DB_PASSWORD = "secure-prod-pass" (overridden)
# API_KEY = "common-key" (inherited from common)
```

### Precedence Order

1. **Environment-specific** secrets (highest priority)
2. **Common** secrets (fallback)

---

## Comparison: Before vs After

### Before (Manual)

```bash
# Local deployment
../quay secrets export > .env
docker-compose up --build

# Staging deployment
eval $(../quay secrets export)
eval $(../quay secrets export --env staging)
kamal deploy -c config/deploy.staging.yml

# Production deployment
eval $(../quay secrets export)
eval $(../quay secrets export --env production)
kamal deploy -c config/deploy.production.yml
```

### After (with Quay Deploy)

```bash
# Local deployment
../quay deploy local

# Staging deployment
../quay deploy staging

# Production deployment
../quay deploy production
```

**Much simpler!** Quay handles all the complexity.

---

## CI/CD Integration

### GitHub Actions

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy-staging:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Install Quay
        run: |
          git clone https://github.com/thequay/quay
          export PATH="$PWD/quay:$PATH"

      - name: Setup Secrets
        env:
          QUAY_AGE_KEY: ${{ secrets.QUAY_AGE_KEY }}
        run: |
          mkdir -p .quay/keys
          echo "$QUAY_AGE_KEY" > .quay/keys/age.key

      - name: Deploy to Staging
        run: quay deploy staging

  deploy-production:
    needs: deploy-staging
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      # ... same setup ...

      - name: Deploy to Production
        run: quay deploy production
```

---

## Dry Run (Recommended!)

Always preview deployments first:

```bash
# See what will happen without deploying
../quay deploy staging --dry-run
../quay deploy production --dry-run
```

Output shows:
- Which secrets will be loaded
- Which deployment tool will be used
- Which config file will be used

---

## Environment Configuration

Quay automatically detects environments and uses the right config:

| Environment | Config File | Tool |
|------------|-------------|------|
| `local` | docker-compose.yml | docker-compose |
| `staging` | config/deploy.staging.yml | kamal |
| `production` | config/deploy.yml | kamal |
| `<custom>` | config/deploy.<custom>.yml | kamal |

### Custom Environments

```bash
# Add custom environment
../quay secrets set --env qa APP_SECRET "qa-secret"

# Create config
cp config/deploy.staging.yml config/deploy.qa.yml
# Edit config/deploy.qa.yml...

# Deploy!
../quay deploy qa
```

---

## Troubleshooting

### Secrets Not Loading

```bash
# Verify secrets exist
../quay secrets list --env production

# Test export
../quay secrets export --env production

# Check age key
ls -la .quay/keys/age.key
```

### Deployment Fails

```bash
# Use dry-run to preview
../quay deploy production --dry-run

# Check logs
docker-compose logs  # for local
kamal app logs       # for remote
```

### Skip Secrets (for testing)

```bash
# Use existing environment, don't load secrets
../quay deploy staging --skip-secrets
```

---

## Best Practices

### 1. Always Use Dry Run First

```bash
../quay deploy production --dry-run  # Check first
../quay deploy production            # Then deploy
```

### 2. Organize Secrets Logically

- **Common**: Shared across all environments
- **Environment-specific**: Only different values

### 3. Never Commit Private Keys

```gitignore
.quay/keys/
.env
.env.*
```

### 4. Backup Your Keys

```bash
cp .quay/keys/age.key ~/secure-backup/
```

### 5. Rotate Secrets Regularly

```bash
../quay secrets rotate API_KEY "new-value"
```

---

## Summary

Quay simplifies deployment to a single command:

```bash
quay deploy <environment>
```

✅ Automatic secret loading and merging
✅ Automatic tool selection (docker-compose or kamal)
✅ Automatic config file selection
✅ Dry-run support for safety
✅ Works with any environment

**No more manual steps. No more complexity. Just deploy.** 🚀

---

## Next Steps

1. Test with `quay deploy local`
2. Try dry-run: `quay deploy staging --dry-run`
3. Deploy to staging: `quay deploy staging`
4. Deploy to production: `quay deploy production`
5. Integrate with CI/CD

**You're ready for production!**
