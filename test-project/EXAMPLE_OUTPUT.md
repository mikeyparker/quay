# Example API Response

This shows what the test application returns when queried.

## GET / (Main endpoint)

Shows all secrets with detailed validation information:

```json
{
  "message": "Quay Test Application",
  "environment": "local",
  "status": "running",
  "timestamp": "2025-10-12T08:35:24.450Z",
  "warning": "⚠️  This is a demo app - it displays secret values for demonstration purposes only!",
  "secrets": {
    "APP_SECRET": {
      "loaded": true,
      "value": "local-development-secret",
      "source": "Quay"
    },
    "DB_PASSWORD": {
      "loaded": true,
      "value": "common-db-pass-xyz",
      "source": "Quay"
    },
    "API_KEY": {
      "loaded": true,
      "value": "local-api-key-123",
      "source": "Quay"
    }
  },
  "summary": {
    "total": 3,
    "loaded_from_quay": 3,
    "using_defaults": 0
  }
}
```

## Console Output

When the server starts, it displays:

```
🚀 Quay Test Application
   Environment: local
   Port: 3000

📦 Secrets loaded:
   APP_SECRET: local-development-secret
   DB_PASSWORD: common-db-pass-xyz
   API_KEY: local-api-key-123

⚠️  This is a demo app that displays secrets for demonstration purposes!
   Never do this in production.
```

## Secret Merging Demonstration

This clearly shows how Quay merges secrets:

### Common secrets (base layer):
```bash
APP_SECRET = "common-secret-12345"
DB_PASSWORD = "common-db-pass-xyz"
API_KEY = "common-api-key-abc"
```

### Local secrets (override layer):
```bash
APP_SECRET = "local-development-secret"  # Overrides common
API_KEY = "local-api-key-123"            # Overrides common
# DB_PASSWORD not set, inherits from common
```

### Final result (what the app receives):
```bash
APP_SECRET = "local-development-secret"  # From local ✅
DB_PASSWORD = "common-db-pass-xyz"      # From common ✅
API_KEY = "local-api-key-123"           # From local ✅
```

This demonstrates that:
1. ✅ Common secrets provide a base layer
2. ✅ Environment-specific secrets override common
3. ✅ Secrets not overridden inherit from common
4. ✅ The actual secret values are visible (for demo purposes)

## Comparing Environments

### Local (docker-compose):
```bash
quay deploy local
# Uses: common + local secrets
# APP_SECRET: local-development-secret
```

### Staging (kamal):
```bash
quay deploy staging
# Uses: common + staging secrets
# APP_SECRET: staging-secret-67890
```

### Production (kamal):
```bash
quay deploy production
# Uses: common + production secrets
# APP_SECRET: production-secret-99999
```

Each environment gets the right secrets automatically! 🎉
