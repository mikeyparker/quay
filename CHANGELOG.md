# Changelog

All notable changes to Quay will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.2] - 2025-10-27

### Changed
- **License changed from MIT to AGPL-3.0**
  - Protects against commercial competitors forking and hosting Quay without contributing back
  - Still completely free for self-hosted use
  - Commercial licenses available for organizations wanting to avoid AGPL obligations
  - See LICENSE-COMMERCIAL.md for commercial licensing options
  - Aligns with "Simple Analytics for Ops" positioning (similar to Plausible Analytics)

### Added
- LICENSE-COMMERCIAL.md with commercial licensing details and pricing tiers
- AGPL-3.0 license headers to all source files
- Dual-licensing documentation in README.md

## [0.1.1] - 2025-10-13

### Added
- `quay stop` command for stopping containers and cleaning up resources
  - `quay stop local` - Stop docker-compose containers and remove .env file
  - `quay stop staging/production` - Stop Kamal-managed containers
  - `--volumes` flag to remove volumes (docker-compose only)
  - `--remove` flag to completely remove containers
  - `--keep-secrets` flag to preserve .env file on local stop
  - Automatic .env cleanup for security on local stop (can be disabled with --keep-secrets)
  - Safety confirmation prompt when using `--remove` on production

### Fixed
- `quay secrets list` now discovers environments dynamically instead of being hardcoded to common/staging/production
  - Custom environments like "local" are now properly displayed
  - All environments are automatically discovered from existing secret files
  - Backup and rotated files are now excluded from listings

### Changed
- Enhanced deployment workflow symmetry with `quay deploy` and `quay stop` commands

## [0.1.0] - 2025-10-10

### Phase 1: Secrets Management ✅

#### Added
- Initial project structure and CLI framework
- `quay init` - Initialize Quay in a project
- `quay secrets init` - Generate age encryption keys
- `quay secrets set` - Store encrypted secrets
- `quay secrets get` - Retrieve and decrypt secrets
- `quay secrets list` - List all stored secrets
- `quay secrets delete` - Delete secrets
- `quay secrets rotate` - Rotate secrets with automatic backup
- `quay secrets audit` - Show access audit information
- `quay secrets export` - Export secrets as environment variables
- Environment-specific secrets (common, staging, production)
- Age encryption for git-safe secret storage
- Comprehensive help system
- Color-coded CLI output
- Automatic backup on secret rotation/overwrite

#### Security
- Private keys automatically gitignored
- Encrypted secrets safe to commit
- Age encryption with modern cryptography
- Audit trail for access control

#### Documentation
- Comprehensive README with quick start guide
- Usage examples for all commands
- Security best practices
- Roadmap for future phases
- MIT License

### Coming Soon

#### Phase 2: Backup Automation
- Restic integration for encrypted backups
- PostgreSQL, Redis, and volume backups
- Backblaze B2 storage support
- Automated restoration tests

#### Phase 3: Team Access Management
- SSH key distribution
- Access matrix reports
- Team onboarding/offboarding automation

#### Phase 4: Monitoring & Alerting
- Uptime Kuma integration
- Health checks and alerts
- Resource monitoring

#### Phase 5: Disaster Recovery
- Generated runbooks
- Automated DR testing
- One-command recovery procedures

---

## Release Notes

### v0.1.0 - Initial Release

This is the first release of Quay, focusing on secrets management. The tool is ready for testing and provides a complete solution for managing encrypted secrets in Kamal deployments.

**Key Features:**
- Modern age encryption
- Git-safe secret storage
- Multi-environment support
- Easy secret rotation
- Comprehensive CLI

**Status:** Ready for testing with real projects
**Next:** Phase 2 (Backup Automation)
