# Quay Quick Start

Get up and running with Quay in 5 minutes.

## Prerequisites

```bash
# macOS
brew install age

# Linux (Debian/Ubuntu)
sudo apt install age

# Linux (Fedora/RHEL)
sudo dnf install age
```

## Installation

```bash
# Clone the repository
git clone https://github.com/thequay/quay.git
cd quay

# Add to PATH (add this to your ~/.bashrc or ~/.zshrc)
export PATH="$PWD:$PATH"

# Verify installation
quay --version
```

## 30-Second Setup

```bash
# 1. Initialize in your Kamal project
cd your-kamal-project
quay init

# 2. Generate encryption key
quay secrets init
# ⚠️ IMPORTANT: Back up .quay/keys/age.key securely!

# 3. Store your first secret
quay secrets set DB_PASSWORD "super-secret-123"

# 4. Retrieve it
quay secrets get DB_PASSWORD
# Output: super-secret-123

# Done! Your secret is encrypted in .quay/secrets/common-DB_PASSWORD.age
```

## Common Workflows

### Migrating from .kamal/secrets

```bash
# Read your existing secrets
cat .kamal/secrets-common

# Store each one in Quay
quay secrets set SECRET_KEY_BASE "your-value"
quay secrets set DATABASE_URL "your-value"
# ... repeat for each secret

# Do the same for environment-specific secrets
quay secrets set --env production RAILS_MASTER_KEY "prod-value"
quay secrets set --env staging RAILS_MASTER_KEY "staging-value"

# Verify all secrets
quay secrets list

# Remove old plaintext files
rm .kamal/secrets-common .kamal/secrets.production .kamal/secrets.staging
```

### Using Quay for Deployments

**Option 1: Unified deployment interface (recommended)**

```bash
# Deploy locally with docker-compose
quay deploy local

# Deploy to staging
quay deploy staging

# Deploy to production
quay deploy production

# Stop and clean up
quay stop local
quay stop staging
```

**Option 2: Export to .env file**

```bash
# Export all production secrets
quay secrets export --env production > .env.production

# Reference in config/deploy.yml
env:
  secret:
    - .env.production
```

**Option 3: Direct environment variables**

```bash
# In your deploy script
eval $(quay secrets export --env production)
kamal deploy
```

### Daily Operations

```bash
# List all secrets
quay secrets list

# List production secrets only
quay secrets list --env production

# Get a specific secret
quay secrets get API_KEY --env production

# Rotate a secret (backs up old value)
quay secrets rotate DB_PASSWORD "new-password-here"

# Delete a secret
quay secrets delete OLD_SECRET

# Audit access
quay secrets audit
```

## Cheat Sheet

### All Commands

```bash
# Initialization
quay init                           # Initialize Quay in project
quay secrets init                   # Generate age key

# Setting secrets
quay secrets set NAME "value"                    # Common secret
quay secrets set --env ENV NAME "value"          # Environment secret

# Getting secrets
quay secrets get NAME                            # Get common secret
quay secrets get --env ENV NAME                  # Get env secret

# Listing
quay secrets list                                # All secrets (dynamically discovers envs)
quay secrets list --env ENV                      # Environment secrets

# Management
quay secrets delete NAME                         # Delete secret
quay secrets delete --env ENV NAME               # Delete env secret
quay secrets rotate NAME "new-value"             # Rotate with backup
quay secrets audit                               # Show access info
quay secrets export --env ENV                    # Export as shell vars

# Deployment
quay deploy local                                # Deploy locally with docker-compose
quay deploy staging                              # Deploy to staging with Kamal
quay deploy production                           # Deploy to production with Kamal
quay deploy ENV --dry-run                        # Preview deployment

# Container management
quay stop local                                  # Stop local containers
quay stop local --volumes                        # Stop and remove volumes
quay stop staging                                # Stop staging containers
quay stop production --remove                    # Remove production containers

# Help
quay help                           # Show help
quay secrets help                   # Secrets help
quay deploy help                    # Deploy help
quay stop help                      # Stop help
quay --version                      # Show version
```

### Environments

- `common` - Shared across all environments (default)
- `local` - Local development-specific
- `staging` - Staging-specific
- `production` - Production-specific
- `[custom]` - Any custom environment name

Note: Quay dynamically discovers environments from your secret files.

### File Locations

```
.quay/
├── keys/
│   └── age.key                     # 🔒 Private key (NEVER commit)
├── secrets/
│   ├── common-SECRET_NAME.age      # ✅ Safe to commit
│   ├── staging-SECRET_NAME.age     # ✅ Safe to commit
│   └── production-SECRET_NAME.age  # ✅ Safe to commit
├── config.yml                      # Project config
└── team.yml                        # Team access (future)
```

## Security Checklist

- [ ] `.quay/keys/age.key` is in .gitignore
- [ ] Private key backed up in 1Password/password manager
- [ ] Plaintext secret files deleted
- [ ] `.env*` files in .gitignore
- [ ] Secrets verified with `quay secrets list`
- [ ] Team knows how to retrieve secrets

## Troubleshooting

### "age is not installed"

```bash
# macOS
brew install age

# Linux
apt install age  # or dnf install age
```

### "Quay is not initialized"

```bash
# Run in project root
quay init
```

### "Secrets are not initialized"

```bash
# Generate encryption key first
quay secrets init
```

### "Secret not found"

```bash
# List all secrets to see what exists
quay secrets list

# Check if it's in a different environment
quay secrets list --env production
quay secrets list --env staging
```

### Can't decrypt secrets

Make sure you have the correct private key:
```bash
# Check key location
ls -la .quay/keys/age.key

# If missing, restore from backup
# The key is required to decrypt secrets!
```

## Next Steps

1. ✅ Install and test Quay
2. ✅ Migrate your secrets
3. 📚 Read the [full README](README.md)
4. 🎯 Deploy with confidence
5. 🚀 Contribute or give feedback

## Support

- 📖 [Full Documentation](README.md)
- 📝 [Implementation Progress](PROGRESS.md)
- ✅ [TODO & Roadmap](TODO.md)
- 🐛 [Report Issues](https://github.com/thequay/quay/issues)

---

**Version:** 0.1.1
**Status:** Phase 1 Complete - Ready for Testing
**Last Updated:** 2025-10-13
