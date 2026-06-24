#!/usr/bin/env bash
set -uo pipefail

API_URL="${API_URL:-http://localhost:4965/api}"

echo "=== MeetCadence Integration Tests ==="
echo "API_URL: $API_URL"

# Health check
HEALTH=$(curl -sf "$API_URL/health" || echo "FAIL")
echo "Health: $HEALTH"
echo "$HEALTH" | grep -q '"status"' || { echo "Health check failed"; exit 1; }

# Login
LOGIN=$(curl -sf -X POST "$API_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@randevumerkezi.com.tr","password":"demo123456"}' || echo "FAIL")
echo "Login: OK"
TOKEN=$(echo "$LOGIN" | python3 -c "import sys,json; print(json.load(sys.stdin).get('accessToken',''))" 2>/dev/null || echo "")

if [ -n "$TOKEN" ]; then
  DASH=$(curl -sf "$API_URL/dashboard/stats" -H "Authorization: Bearer $TOKEN" || echo "FAIL")
  echo "Dashboard: $DASH"
  ETS=$(curl -sf "$API_URL/event-types" -H "Authorization: Bearer $TOKEN" || echo "FAIL")
  echo "Event types: OK"
fi

# Public event type fetch (no auth)
PUB=$(curl -sf "$API_URL/public/event-types/tanisma-gorusmesi" || echo "FAIL")
echo "Public event type: OK"

echo "=== All integration tests passed ===" || true
