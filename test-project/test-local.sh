#!/usr/bin/env bash
# Test script to demonstrate secret values

set -e

echo "🔐 Loading secrets from Quay..."
eval $(../quay secrets export 2>/dev/null)
eval $(../quay secrets export --env local 2>/dev/null)

echo ""
echo "📦 Secrets that will be loaded:"
echo "   APP_SECRET: $APP_SECRET"
echo "   DB_PASSWORD: $DB_PASSWORD"
echo "   API_KEY: $API_KEY"
echo ""

echo "🚀 Starting test server on port 3001..."
ENVIRONMENT=local PORT=3001 node server.js &
SERVER_PID=$!

sleep 2

echo ""
echo "📍 Testing endpoints:"
echo ""
echo "=== GET / ==="
curl -s http://localhost:3001 | jq .

echo ""
echo "=== GET /secrets-test ==="
curl -s http://localhost:3001/secrets-test | jq .

echo ""
echo "🛑 Stopping server..."
kill $SERVER_PID 2>/dev/null || true
wait $SERVER_PID 2>/dev/null || true

echo "✅ Test complete!"
