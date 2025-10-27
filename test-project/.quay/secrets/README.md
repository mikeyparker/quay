# Encrypted Secrets

This directory contains age-encrypted secrets. These files are safe to commit
to git as they are encrypted with age public keys.

## Usage

Set a secret:
    quay secrets set SECRET_NAME "value"

Get a secret:
    quay secrets get SECRET_NAME

List all secrets:
    quay secrets list

## Format

Secrets are stored as individual encrypted files:
- `common-SECRET_NAME.age` - Shared across all environments
- `production-SECRET_NAME.age` - Production-specific secrets
- `staging-SECRET_NAME.age` - Staging-specific secrets
