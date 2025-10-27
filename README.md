# Quay

**Where your containers dock safely.**

Quay is a CLI companion tool for [Kamal](https://kamal-deploy.org/) that scaffolds production-readiness infrastructure. It solves the gap between "Kamal works" and "we're production-ready" by handling secrets, backups, monitoring, team access, and disaster recovery.

## Philosophy

Opinionated, not flexible. One really good way to go from Kamal to production-ready on Hetzner.

## Status

**Phase 1: Secrets Management** - ✅ Complete

## Features

### Secrets Management (Phase 1) ✅

- **Encrypted secrets** using [age](https://github.com/FiloSottile/age)
- **Git-safe by design** - encrypted files can be committed safely
- **Environment-specific** secrets (common, staging, production, or custom)
- **Easy rotation** with automatic backups
- **Team sharing** via multiple age recipients
- **Audit trails** for access control

### Deployment Management (Phase 1) ✅

- **Unified deployment interface** - `quay deploy` abstracts docker-compose and Kamal
- **Container lifecycle management** - `quay stop` for clean shutdown and resource cleanup
- **Automatic secrets loading** - secrets are automatically exported for deployments
- **Environment-aware** - seamlessly switch between local, staging, and production
- **Security-focused** - automatic .env cleanup on local stop

## Installation

### Prerequisites

Install age encryption tool:

```bash
# macOS
brew install age

# Linux (Debian/Ubuntu)
apt install age

# Linux (Fedora/RHEL)
dnf install age
```

### Install Quay

Clone and add to PATH:

```bash
git clone https://github.com/thequay/quay.git
cd quay
export PATH="$PWD:$PATH"  # Add to your shell rc file
```

## Demo Application

A complete containerized application is included in `test-project/` that demonstrates the full deployment workflow across 4 stages:

1. **Local Development** - Develop without containers
2. **Local Container** - Test with Docker Compose
3. **Staging Environment** - Deploy to staging
4. **Production Environment** - Deploy to production

```bash
cd test-project

# Local development
eval $(../quay secrets export)
npm install && npm start

# Local container (requires Docker)
../quay secrets export > .env
docker-compose up --build

# See complete workflow
cat DEPLOYMENT_WORKFLOW.md
```

See [test-project/README.md](test-project/README.md) and [test-project/DEPLOYMENT_WORKFLOW.md](test-project/DEPLOYMENT_WORKFLOW.md) for complete details.

## Quick Start

### 1. Initialize Quay in your project

```bash
cd your-kamal-project
quay init
```

This creates a `.quay/` directory with the necessary structure.

### 2. Generate encryption keys

```bash
quay secrets init
```

This generates an age key pair. Keep your private key safe!

### 3. Store secrets

```bash
# Common secrets (used across all environments)
quay secrets set DB_PASSWORD "your-secure-password"
quay secrets set REDIS_URL "redis://localhost:6379"

# Environment-specific secrets
quay secrets set --env production SECRET_KEY_BASE "prod-secret-key"
quay secrets set --env staging SECRET_KEY_BASE "staging-secret-key"
```

### 4. Retrieve secrets

```bash
# Get a common secret
quay secrets get DB_PASSWORD

# Get an environment-specific secret
quay secrets get --env production SECRET_KEY_BASE
```

### 5. List all secrets

```bash
quay secrets list

# List secrets for a specific environment
quay secrets list --env production
```

### 6. Export for deployment

```bash
# Export as environment variables
quay secrets export --env production > .env.production

# Or source directly in your shell
eval $(quay secrets export --env production)
```

## Usage

### Commands

```bash
# General
quay init                               # Initialize Quay in current project
quay version                            # Show version
quay help                               # Show help

# Secrets Management
quay secrets init                       # Generate age encryption key
quay secrets set NAME "value"           # Store a secret
quay secrets set --env ENV NAME "value" # Store environment-specific secret
quay secrets get NAME                   # Retrieve a secret
quay secrets get --env ENV NAME         # Retrieve environment-specific secret
quay secrets list                       # List all secrets (dynamically discovers environments)
quay secrets list --env ENV             # List secrets for specific environment
quay secrets delete NAME                # Delete a secret
quay secrets rotate NAME "new-value"    # Rotate a secret (backs up old value)
quay secrets audit                      # Show access audit information
quay secrets export --env ENV           # Export secrets as shell exports

# Deployment Management
quay deploy local                       # Deploy locally with docker-compose
quay deploy staging                     # Deploy to staging with Kamal
quay deploy production                  # Deploy to production with Kamal
quay deploy ENV --dry-run               # Preview deployment without executing

# Container Management
quay stop local                         # Stop local containers and remove .env
quay stop local --volumes               # Stop and remove volumes
quay stop local --keep-secrets          # Stop but keep .env file
quay stop staging                       # Stop staging containers
quay stop production                    # Stop production containers
quay stop ENV --remove                  # Completely remove containers (with confirmation)
```

### Environment Options

Secrets can be scoped to different environments:

- `common` (default) - Shared across all environments
- `local` - Local development-specific secrets
- `staging` - Staging-specific secrets
- `production` - Production-specific secrets
- `[custom]` - Any custom environment name you define

Note: Quay dynamically discovers all environments from your secret files, so you're not limited to predefined environments.

## Project Structure

After initialization, your project will have:

```
.quay/
├── config.yml              # Environment definitions
├── keys/
│   └── age.key            # Local age private key (gitignored)
├── secrets/
│   ├── common-*.age       # Encrypted common secrets (git-safe)
│   ├── production-*.age   # Encrypted production secrets (git-safe)
│   └── staging-*.age      # Encrypted staging secrets (git-safe)
├── team.yml               # Team access definitions
├── backups/               # Backup configuration (coming soon)
└── monitoring/            # Monitor definitions (coming soon)
```

## Security

### What's Safe to Commit

✅ **Safe to commit:**
- All `.age` encrypted files in `.quay/secrets/`
- `.quay/config.yml`
- `.quay/team.yml`
- Everything except private keys

❌ **Never commit:**
- `.quay/keys/age.key` (your private key)
- Any `.env` or `.env.*` files with plaintext secrets
- Backup files (`.backup-*`, `.rotated-*`)

### Key Management

1. **Back up your private key** in a secure location:
   - 1Password, LastPass, or other password manager
   - Encrypted backup drive
   - Multiple secure locations

2. **Share the public key** with team members:
   ```bash
   age-keygen -y .quay/keys/age.key
   ```

3. **Team member onboarding:**
   - Add their age public key to `.quay/team.yml`
   - Re-encrypt secrets with multiple recipients (coming soon)

## Roadmap

- [x] **Phase 1: Secrets Management** (Current)
  - [x] Age encryption
  - [x] Environment-specific secrets
  - [x] Secret rotation
  - [x] Audit trails
  - [ ] Multi-recipient encryption (team sharing)
  - [ ] Kamal integration (auto-deploy secrets)

- [ ] **Phase 2: Backup Automation**
  - [ ] Restic integration
  - [ ] PostgreSQL backups
  - [ ] Redis backups
  - [ ] Volume backups
  - [ ] Backblaze B2 storage
  - [ ] Automated restoration tests

- [ ] **Phase 3: Team Access Management**
  - [ ] SSH key distribution
  - [ ] Access matrix reports
  - [ ] Automated onboarding/offboarding

- [ ] **Phase 4: Monitoring & Alerting**
  - [ ] Uptime Kuma integration
  - [ ] Health checks
  - [ ] Disk/memory monitoring
  - [ ] Email/Slack alerts

- [ ] **Phase 5: Disaster Recovery**
  - [ ] Generated runbooks
  - [ ] DR testing automation
  - [ ] One-command recovery

## Deployment Workflow

Quay provides a complete deployment workflow that abstracts both docker-compose and Kamal:

### Local Development

```bash
# Deploy locally with docker-compose
quay deploy local

# View logs
docker-compose logs -f

# Stop and clean up
quay stop local
```

### Remote Deployment

```bash
# Deploy to staging
quay deploy staging

# Deploy to production
quay deploy production

# Stop containers (without removing)
quay stop staging

# Completely remove containers (with confirmation)
quay stop production --remove
```

### How it works

1. **`quay deploy ENV`** automatically:
   - Loads common secrets
   - Merges environment-specific secrets (overriding common)
   - For local: Exports to `.env` and runs `docker-compose up --build -d`
   - For remote: Runs `kamal deploy -c config/deploy.ENV.yml`

2. **`quay stop ENV`** automatically:
   - For local: Runs `docker-compose down` and removes `.env` file
   - For remote: Runs `kamal app stop -c config/deploy.ENV.yml`

## Integration with Kamal

Quay is designed to work seamlessly with Kamal. The `quay deploy` command handles secrets automatically.

### Manual integration (if needed)

```bash
# Export secrets to an environment file
quay secrets export --env production > .env.production

# Reference in Kamal config (config/deploy.yml)
env:
  secret:
    - .env.production
```

### Direct integration (coming soon)

```yaml
# config/deploy.yml
env:
  secret:
    - quay://production  # Quay will auto-decrypt and inject
```

## Development

### Architecture

Quay is currently built as a collection of bash scripts for rapid iteration and simplicity:

- `quay` - Main CLI entry point
- `lib/quay-init` - Project initialization
- `lib/quay-secrets` - Secrets management
- `lib/quay-deploy` - Deployment orchestration
- `lib/quay-stop` - Container lifecycle management

### Future: Go Rewrite

Once we have users and proven workflows, Quay will be rewritten in Go:
- Single binary distribution
- Cross-platform (Linux/Mac/Windows)
- Parallel operations
- No dependencies

## Contributing

This project is currently in early development (Phase 1). Contributions welcome!

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

Quay is dual-licensed:

### AGPL-3.0 (Open Source)
Free for self-hosted use. If you modify Quay and run it as a service, you must open-source your modifications.

### Commercial License
For commercial use without AGPL obligations. Available at $29-499/month depending on your needs.

See [LICENSE](LICENSE) for AGPL-3.0 terms and [LICENSE-COMMERCIAL.md](LICENSE-COMMERCIAL.md) for commercial licensing options.

**Questions about licensing?** Contact: hello@thequay.sh

## Support

- Issues: [GitHub Issues](https://github.com/thequay/quay/issues)
- Docs: [thequay.sh/docs](https://thequay.sh/docs) (coming soon)
- Twitter: [@thequay](https://twitter.com/thequay) (coming soon)

## Acknowledgments

- [Kamal](https://kamal-deploy.org/) - The deployment tool that inspired Quay
- [age](https://github.com/FiloSottile/age) - Modern encryption tool
- [Restic](https://restic.net/) - Backup program (Phase 2)
- The 37signals team for their work on Kamal

---

Built with love for teams running Kamal on Hetzner.

**Status**: Phase 1 (Secrets Management & Deployment) - Ready for testing
**Version**: 0.1.1
