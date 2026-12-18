#!/usr/bin/env bash
# Run: bash scripts/smoke-test.sh
# Optional: DB="postgres://..." enables the payments and wallet checks

BASE="${BASE:-http://localhost:5000/api}"
ADMIN_EMAIL="${ADMIN_EMAIL:-admin@test.com}"
ADMIN_PASSWORD="${ADMIN_PASSWORD:-admin1234}"
RUN=$(date +%s)
PASS=0
FAIL=0

# ---------- helpers ----------
call() {  # call METHOD PATH [TOKEN] [JSON]  ->  sets STATUS and BODY
  local method=$1 path=$2 token=${3:-} data=${4:-}
  local args=(-s -o /tmp/smoke-body.json -w "%{http_code}" -X "$method" "$BASE$path" -H "Content-Type: application/json")
  [ -n "$token" ] && args+=(-H "Authorization: Bearer $token")
  [ -n "$data" ] && args+=(-d "$data")
  STATUS=$(curl "${args[@]}")
  BODY=$(cat /tmp/smoke-body.json)
}
field() { echo "$BODY" | jq -r "$1"; }
ok()  { echo "  ✅ $1"; PASS=$((PASS+1)); }
bad() { echo "  ❌ $1"; [ -n "${2:-}" ] && echo "     $2"; FAIL=$((FAIL+1)); }
expect() { [ "$STATUS" = "$2" ] && ok "$1 ($STATUS)" || bad "$1: expected $2, got $STATUS" "$BODY"; }

# a different phone number per test user
ph() { printf "09%09d" $(( (RUN % 100000000) * 10 + $1 )); }

# stop the whole run if a setup step failed
need() {
  if [ -z "$2" ] || [ "$2" = "null" ]; then
    echo "  ⛔ setup failed: $1 (stopping, because every later check depends on it)"
    echo "     $BODY"
    exit 1
  fi
}

# stop early if jq is missing
command -v jq >/dev/null || { echo "jq is not installed. Run: brew install jq"; exit 1; }

DOCS='{"licenseNumber":"N01-23-456789","vehiclePlate":"ABC 1234","vehicleModel":"Honda Click","licenseDocUrl":"https://example.com/l.jpg","governmentIdUrl":"https://example.com/id.jpg","vehicleDocUrl":"https://example.com/orcr.jpg"}'
RIDE='{"pickupAddress":"SM City Bacoor","pickupLat":14.4,"pickupLng":120.9,"destinationAddress":"Robinsons Imus","destinationLat":14.38,"destinationLng":120.94,"estimatedFare":85,"paymentMethod":"cash"}'

# ---------- 1. server ----------
echo "1. Server"
STATUS=$(curl -s -o /dev/null -w "%{http_code}" "${BASE%/api}/health"); BODY="(is the backend running?)"
expect "health check" 200

# ---------- 2. accounts ----------
echo "2. Accounts"
call POST /auth/register "" "{\"fullName\":\"Cust One\",\"email\":\"cust1.$RUN@test.com\",\"phone\":\"$(ph 1)\",\"password\":\"test1234\"}"
expect "register customer 1" 201; CUST1=$(field .token); need "customer 1 token" "$CUST1"

call POST /auth/register "" "{\"fullName\":\"Cust Two\",\"email\":\"cust2.$RUN@test.com\",\"phone\":\"$(ph 2)\",\"password\":\"test1234\"}"
expect "register customer 2" 201; CUST2=$(field .token); need "customer 2 token" "$CUST2"

call POST /auth/register "" "{\"fullName\":\"Rider One\",\"email\":\"rider1.$RUN@test.com\",\"phone\":\"$(ph 3)\",\"password\":\"test1234\",\"role\":\"rider\"}"
expect "register rider 1" 201; RIDER1=$(field .token); RIDER1_ID=$(field .user.id); need "rider 1 token" "$RIDER1"

call POST /auth/register "" "{\"fullName\":\"Rider Two\",\"email\":\"rider2.$RUN@test.com\",\"phone\":\"$(ph 4)\",\"password\":\"test1234\",\"role\":\"rider\"}"
expect "register rider 2 (stays unapproved)" 201; RIDER2=$(field .token); need "rider 2 token" "$RIDER2"

call POST /auth/login "" "{\"email\":\"$ADMIN_EMAIL\",\"password\":\"$ADMIN_PASSWORD\"}"
expect "admin login" 200; ADMIN=$(field .token); need "admin token (does the admin account exist?)" "$ADMIN"

call POST /auth/login "" "{\"email\":\"cust1.$RUN@test.com\",\"password\":\"wrong-password\"}"
expect "wrong password is refused" 401

call POST /auth/register "" "{\"fullName\":\"Sneaky\",\"email\":\"sneaky.$RUN@test.com\",\"phone\":\"$(ph 5)\",\"password\":\"test1234\",\"role\":\"admin\"}"
[ "$STATUS" = "201" ] && [ "$(field .user.role)" != "admin" ] \
  && ok "can't self-register as admin" \
  || bad "ANYONE CAN REGISTER AS ADMIN (or the request failed). Use: const safeRole = role === 'rider' ? 'rider' : 'customer'" "$BODY"

# ---------- 3. rider verification ----------
echo "3. Rider verification"
call PATCH /rider/online-status "$RIDER1" '{"isOnline":true}'
expect "unapproved rider can't go online" 403

call PUT /rider/documents "$RIDER1" "$DOCS"
expect "rider submits documents" 200

call GET /admin/riders/pending "$ADMIN"
expect "admin lists pending riders" 200
PROFILE_ID=$(echo "$BODY" | jq -r --arg e "rider1.$RUN@test.com" '.riders[] | select(.email==$e) | .id')
[ -n "$PROFILE_ID" ] && ok "rider 1 appears in the pending list" || bad "rider 1 missing from the pending list" "$BODY"
need "rider 1 profile id" "$PROFILE_ID"

call PATCH "/admin/riders/$PROFILE_ID/approval" "$ADMIN" '{"status":"approved"}'
expect "admin approves rider 1" 200

call PATCH /rider/online-status "$RIDER1" '{"isOnline":true}'
expect "approved rider goes online" 200

# ---------- 4. happy path ----------
echo "4. Ride: book, accept, start, complete"
call POST /bookings "$CUST1" "$RIDE"
expect "customer books a ride" 201; B1=$(field .booking.id); need "booking 1 id" "$B1"

call GET /bookings/pending "$RIDER1"
echo "$BODY" | jq -e --arg id "$B1" '.bookings | map(.id|tostring) | index($id)' >/dev/null \
  && ok "rider sees the booking in the pending list" || bad "booking missing from the pending list" "$BODY"

call PATCH "/bookings/$B1/accept" "$RIDER1"
expect "rider accepts" 200

call GET /bookings/mine "$CUST1"
[ "$(echo "$BODY" | jq -r --arg id "$B1" '.bookings[] | select((.id|tostring)==$id) | .status')" = "accepted" ] \
  && ok "customer sees status 'accepted'" || bad "customer doesn't see 'accepted'" "$BODY"

call PATCH "/bookings/$B1/status" "$RIDER1" '{"status":"in_progress"}'
expect "rider starts the ride" 200

call PATCH "/bookings/$B1/status" "$RIDER1" '{"status":"completed"}'
expect "rider completes the ride" 200

call PATCH "/bookings/$B1/status" "$RIDER1" '{"status":"completed"}'
expect "completing twice is refused (no double payment)" 400

# ---------- 5. payments (needs DB="postgres://...") ----------
echo "5. Payments"
if [ -n "${DB:-}" ] && command -v psql >/dev/null; then
  N=$(psql "$DB" -tAc "SELECT count(*) FROM payments WHERE booking_id = '$B1'")
  [ "$N" = "1" ] && ok "exactly one payment row" || bad "expected 1 payment row, found $N"
  POS=$(psql "$DB" -tAc "SELECT balance > 0 FROM wallets WHERE user_id = '$RIDER1_ID'")
  [ "$POS" = "t" ] && ok "rider wallet was credited" || bad "rider wallet is empty or missing"
else
  echo "  (skipped: set DB=\"postgres://...\" and install psql to check payments)"
fi

# ---------- 6. ratings ----------
echo "6. Ratings"
call POST /ratings "$CUST1" "{\"bookingId\":\"$B1\",\"stars\":5,\"comment\":\"Great ride\"}"
expect "customer rates the rider" 201
call POST /ratings "$CUST1" "{\"bookingId\":\"$B1\",\"stars\":4}"
expect "rating twice is refused" 409

# ---------- 7. who is allowed to do what ----------
echo "7. Permissions"
call GET /bookings/mine
expect "no token is refused" 401
call GET /admin/riders/pending "$CUST1"
expect "customer can't use admin routes" 403
call POST /bookings "$RIDER1" "$RIDE"
expect "rider can't book a ride" 403
call POST /bookings "$CUST1" '{"pickupAddress":""}'
expect "booking without addresses is refused" 400

call POST /bookings "$CUST1" "$RIDE"
expect "customer 1 books a second ride" 201; B2=$(field .booking.id); need "booking 2 id" "$B2"

call PATCH "/bookings/$B1/status" "$CUST2" '{"status":"cancelled"}'
expect "another customer can't touch someone else's booking" 403
call PATCH "/bookings/$B2/status" "$CUST1" '{"status":"completed"}'
expect "customer can't mark a ride completed" 400
call PATCH "/bookings/$B2/status" "$CUST1" '{"status":"banana"}'
expect "unknown status is refused" 400
call PATCH "/bookings/$B2/status" "$RIDER1" '{"status":"in_progress"}'
expect "rider can't start a ride they haven't accepted" 403

call GET /bookings/pending "$RIDER2"
expect "unapproved rider can't read pending bookings" 403
call PATCH "/bookings/$B2/accept" "$RIDER2"
expect "unapproved rider can't accept" 403

call PATCH /rider/online-status "$RIDER1" '{"isOnline":false}'
expect "rider goes offline" 200
call PATCH "/bookings/$B2/accept" "$RIDER1"
expect "offline rider can't accept" 403
call PATCH /rider/online-status "$RIDER1" '{"isOnline":true}'
expect "rider goes back online" 200

call PATCH "/bookings/$B2/accept" "$RIDER1"
expect "rider accepts the second ride" 200

call POST /bookings "$CUST2" "$RIDE"
expect "customer 2 books a ride" 201; B3=$(field .booking.id); need "booking 3 id" "$B3"
call PATCH "/bookings/$B3/accept" "$RIDER1"
expect "rider can't accept a second ride while busy" 409

call POST /bookings "$CUST1" "$RIDE"
expect "customer can't book twice at once (needs the LIVE-7 backend change)" 409

call PATCH "/bookings/$B3/status" "$CUST2" '{"status":"cancelled"}'
expect "customer cancels their own pending ride" 200

call PATCH "/bookings/$B2/status" "$RIDER1" '{"status":"in_progress"}'
expect "rider starts ride 2" 200
call PATCH "/bookings/$B2/status" "$RIDER1" '{"status":"completed"}'
expect "rider completes ride 2" 200

# ---------- summary ----------
echo
echo "Passed: $PASS   Failed: $FAIL"
[ "$FAIL" -eq 0 ]
