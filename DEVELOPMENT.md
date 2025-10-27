# Quay Development Guide

**For contributors and maintainers**

## Project Overview

Quay is a bash-based CLI tool (for now) that provides production-ready infrastructure for Kamal deployments. Built weekend-by-weekend to solve real deployment gaps.

### Key Stats

- **Lines of Code:** ~2,000 total (code + docs)
- **Language:** Bash (v0.1.0), Go (planned for v1.0.0)
- **Dependencies:** `age` encryption tool
- **License:** MIT
- **Status:** Phase 1 complete, testing in progress

## Repository Structure

```
thequay/
├── quay                    # Main CLI entry point (85 lines)
├── lib/
│   ├── quay-init          # Project initialization (154 lines)
│   └── quay-secrets       # Secrets management (342 lines)
│
├── Documentation/
│   ├── README.md          # User-facing documentation
│   ├── QUICKSTART.md      # 5-minute setup guide
│   ├── PROGRESS.md        # Development progress tracking
│   ├── TODO.md            # Immediate next steps
│   ├── CHANGELOG.md       # Version history
│   ├── DEVELOPMENT.md     # This file
│   └── LICENSE            # MIT License
│
├── Config/
│   └── .gitignore         # Protects private keys
│
└── test-project/          # Local testing (gitignored)
    └── .quay/             # Generated structure
```

## Development Philosophy

### Weekend-Driven Development

Built in phases over weekends:
- **Friday Night:** Design + scaffold
- **Saturday:** Implementation + testing
- **Sunday:** Documentation + refinement

### Bash First, Go Later

**Current (v0.x):** Bash scripts
- Fast iteration
- Easy debugging
- Minimal dependencies
- Proves the concept

**Future (v1.0+):** Go rewrite
- Single binary
- Cross-platform
- Parallel operations
- Professional distribution

### Build in Public

- Tweet progress each weekend
- Blog post after each phase
- Share in Kamal Discord
- Get early feedback

## Development Setup

### Prerequisites

```bash
# Install dependencies
brew install age          # macOS
apt install age          # Linux

# Optional: development tools
brew install shellcheck   # Bash linting
```

### Local Development

```bash
# Clone repository
git clone https://github.com/thequay/quay.git
cd quay

# Make scripts executable
chmod +x quay lib/*

# Run locally
./quay --version

# Test in a project
cd test-project
../quay init
../quay secrets init
```

### Running Tests

```bash
# Manual testing workflow
cd test-project
../quay init
../quay secrets init
../quay secrets set TEST_SECRET "value"
../quay secrets get TEST_SECRET
../quay secrets list
../quay secrets delete TEST_SECRET

# Clean up
rm -rf test-project/.quay
```

## Code Organization

### Main CLI (quay)

**Responsibilities:**
- Command routing
- Help text
- Version info
- Common helper functions (info, success, error, warn)

**Adding a new command:**

```bash
# 1. Add case to main() in quay
case "$command" in
    newcommand)
        "$SCRIPT_DIR/lib/quay-newcommand" "$@"
        ;;
esac

# 2. Create lib/quay-newcommand
#!/usr/bin/env bash
set -euo pipefail
# ... implementation

# 3. Make executable
chmod +x lib/quay-newcommand
```

### Subcommands (lib/quay-*)

Each subcommand is a standalone script:

**Structure:**
```bash
#!/usr/bin/env bash
set -euo pipefail

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
# ... etc

# Helper functions
info() { echo -e "${BLUE}ℹ${NC} $*"; }
success() { echo -e "${GREEN}✓${NC} $*"; }
error() { echo -e "${RED}✗${NC} $*" >&2; }
warn() { echo -e "${YELLOW}⚠${NC} $*"; }

# Configuration
QUAY_DIR=".quay"
# ... etc

# Show help
show_help() {
    cat << EOF
# ... help text
EOF
}

# Command implementations
cmd_something() {
    # ... implementation
}

# Main router
main() {
    # Parse args and route to cmd_*
}

main "$@"
```

## Coding Standards

### Bash Style Guide

```bash
# Use strict mode
set -euo pipefail

# Quote all variables
echo "$variable"
echo "${complex_variable}"

# Use meaningful names
local secret_name="$1"  # Good
local sn="$1"           # Bad

# Check for required commands
if ! command -v age &> /dev/null; then
    error "age is not installed"
    exit 1
fi

# Provide helpful error messages
if [[ ! -f "$secret_file" ]]; then
    error "Secret '$name' not found in environment '$env'"
    info "Available secrets:"
    cmd_list --env "$env"
    exit 1
fi

# Use color coding consistently
info "Informational message"
success "Success message"
warn "Warning message"
error "Error message"
```

### User Experience Principles

1. **Clear feedback:** Always tell users what's happening
2. **Helpful errors:** Suggest next steps when things fail
3. **Safe defaults:** Prompt before destructive operations
4. **Consistent interface:** Follow established patterns
5. **Beautiful output:** Use colors, emojis (subtle), formatting

### Error Handling

```bash
# Check prerequisites
check_age_installed() {
    if ! command -v age &> /dev/null; then
        error "age is not installed"
        echo ""
        info "Install age:"
        echo "  macOS:   brew install age"
        echo "  Linux:   apt install age"
        exit 1
    fi
}

# Validate state
check_quay_initialized() {
    if [[ ! -d "$QUAY_DIR" ]]; then
        error "Quay is not initialized"
        info "Run 'quay init' first"
        exit 1
    fi
}

# Confirm destructive operations
warn "Delete secret '$name'?"
read -p "This cannot be undone! (y/N): " -r
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    info "Secret not deleted"
    exit 0
fi
```

## Testing Checklist

Before committing changes:

- [ ] Run shellcheck on modified scripts
- [ ] Test happy path manually
- [ ] Test error conditions
- [ ] Test with missing prerequisites
- [ ] Test with missing .quay directory
- [ ] Test with invalid arguments
- [ ] Verify help text is accurate
- [ ] Check for helpful error messages
- [ ] Test on macOS
- [ ] Test on Linux (if possible)

## Documentation Standards

### Keep Updated

When making changes, update:
- [ ] README.md (if user-facing)
- [ ] QUICKSTART.md (if affects basic workflow)
- [ ] CHANGELOG.md (for all changes)
- [ ] PROGRESS.md (for milestone progress)
- [ ] TODO.md (add/remove items)
- [ ] Help text in scripts

### Documentation Hierarchy

1. **QUICKSTART.md** - Get started in 5 minutes
2. **README.md** - Comprehensive user guide
3. **PROGRESS.md** - Where we are, what's next
4. **TODO.md** - Actionable next steps
5. **DEVELOPMENT.md** - This file (for contributors)
6. **CHANGELOG.md** - Version history

## Release Process (Future)

When ready to release versions:

```bash
# 1. Update version in files
VERSION="0.2.0"
sed -i '' "s/VERSION=\".*\"/VERSION=\"$VERSION\"/" quay

# 2. Update CHANGELOG.md
# Add new section for version

# 3. Create git tag
git tag -a "v$VERSION" -m "Release v$VERSION"
git push origin "v$VERSION"

# 4. Create GitHub release
# Use CHANGELOG content for release notes

# 5. Update Homebrew tap (future)
# Update formula with new version
```

## Future: Go Rewrite

When transitioning to Go:

### Planned Structure

```
quay/
├── cmd/
│   ├── root.go           # Main CLI
│   ├── init.go           # quay init
│   ├── secrets.go        # quay secrets
│   ├── backups.go        # quay backups
│   └── ...
├── internal/
│   ├── age/              # Age encryption wrapper
│   ├── config/           # Config management
│   ├── secrets/          # Secret operations
│   └── ...
├── pkg/                  # Public packages
├── go.mod
└── main.go
```

### Migration Strategy

1. Keep bash version in `legacy/` branch
2. Implement Go version with identical CLI
3. Test both versions in parallel
4. Ship Go version as v1.0.0
5. Deprecate bash version over 6 months

### Go Libraries to Use

- `cobra` - CLI framework
- `viper` - Configuration
- `age` - Age Go library (filippo.io/age)
- `viper` - Config management
- `survey` - Interactive prompts

## Contributing

### For New Contributors

1. Read QUICKSTART.md and README.md
2. Run through manual testing workflow
3. Pick an item from TODO.md
4. Open an issue to discuss approach
5. Submit PR with tests and docs

### For Mike (Primary Developer)

Weekend workflow:
1. Review PROGRESS.md and TODO.md
2. Pick phase or feature to work on
3. Create feature branch
4. Implement + test + document
5. Update all docs
6. Test with Therion
7. Merge to main
8. Tweet progress
9. Blog if milestone complete

## Platform Support

### Current Support

- ✅ macOS (tested on Tahoe/15.0)
- ⚠️ Linux (should work, needs testing)
- ❌ Windows (not supported yet)

### Linux Compatibility Issues

Known issues to fix:
1. `stat` command syntax differs
2. `find` flags may differ
3. Color codes may need adjustment

### Making Scripts Cross-Platform

```bash
# Detect OS
if [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS
    modified=$(stat -f "%Sm" -t "%Y-%m-%d %H:%M" "$file")
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
    # Linux
    modified=$(stat -c "%y" "$file" | cut -d. -f1)
fi
```

## Debugging

### Enable Debug Mode

```bash
# Add to any script for verbose output
set -x  # Print commands as executed

# Or run with bash -x
bash -x lib/quay-secrets set TEST "value"
```

### Common Issues

**"Permission denied"**
```bash
# Make scripts executable
chmod +x quay lib/*
```

**"Command not found"**
```bash
# Check PATH
echo $PATH

# Or run with full path
/path/to/quay/quay secrets list
```

**Age encryption fails**
```bash
# Verify age is installed
which age
age --version

# Check key file exists and is readable
ls -la .quay/keys/age.key
```

## Performance

### Current Performance

- Init: <1 second
- Encrypt secret: <100ms
- Decrypt secret: <100ms
- List secrets: <200ms

All operations are fast enough that optimization isn't needed yet.

### Future Optimizations (Go version)

- Parallel secret operations
- Cached key loading
- Batch encrypt/decrypt

## Security Considerations

### Threat Model

**Protected against:**
- ✅ Secrets committed to git (encrypted)
- ✅ Secrets visible in filesystem (encrypted)
- ✅ Accidental exposure (no plaintext files)

**Not protected against:**
- ❌ Compromised private key (back up securely!)
- ❌ Secrets in shell history (use `-` for stdin)
- ❌ Secrets in process list (short-lived)
- ❌ Physical access to unlocked machine

### Security Best Practices

1. **Back up private keys securely**
2. **Use `-` to read from stdin for sensitive values**
3. **Clear shell history after setting secrets**
4. **Encrypt backups of .quay/keys/**
5. **Rotate secrets regularly**
6. **Audit team access frequently**

### Future Security Enhancements

- [ ] Support reading secrets from stdin
- [ ] Clear clipboard after copy
- [ ] Secrets expiration dates
- [ ] Integration with hardware keys
- [ ] Audit log of all operations

## Questions & Answers

**Q: Why bash first instead of Go?**
A: Rapid prototyping. Bash gets us to working code fast. Go comes when we have users and proven workflows.

**Q: Why age instead of GPG?**
A: Age is modern, simple, and designed for this use case. GPG is complex and error-prone.

**Q: Why not use existing tools like SOPS?**
A: SOPS is great but complex. Quay is opinionated and Kamal-specific. Different use case.

**Q: When will the Go rewrite happen?**
A: After 10-50 users validate the workflows. No point rewriting until we know it's right.

**Q: How to handle secrets in shell history?**
A: Future: add stdin support. Current: clear history or use environment variables.

---

**Maintainer:** Mike Parker
**Status:** Active development (Phase 1 complete)
**Last Updated:** 2025-10-10
