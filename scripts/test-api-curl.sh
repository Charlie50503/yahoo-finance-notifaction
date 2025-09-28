#!/bin/bash

BASE_URL="http://localhost:3000/api"

echo "🚀 Testing Stock Alert System API..."
echo ""

# Test 1: Health Check
echo "📋 Test 1: Health Check"
response=$(curl -s -w "HTTPSTATUS:%{http_code}" "$BASE_URL/healthz")
http_code=$(echo $response | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
body=$(echo $response | sed -e 's/HTTPSTATUS:.*//g')

if [ $http_code -eq 200 ]; then
    echo "✅ Health check passed"
    echo "   Response: $body"
else
    echo "❌ Health check failed (HTTP $http_code)"
    echo "💡 Make sure the server is running on port 3000"
    exit 1
fi

echo ""

# Test 2: Get All Rules
echo "📋 Test 2: Get All Rules"
response=$(curl -s -w "HTTPSTATUS:%{http_code}" "$BASE_URL/rules")
http_code=$(echo $response | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
body=$(echo $response | sed -e 's/HTTPSTATUS:.*//g')

if [ $http_code -eq 200 ]; then
    echo "✅ Get all rules passed"
    echo "   Response: $body"
else
    echo "❌ Get all rules failed (HTTP $http_code)"
fi

echo ""

# Test 3: Create New Rule
echo "📋 Test 3: Create New Rule"
rule_data='{
  "symbol": "TEST",
  "normalized": "TEST",
  "market": "US",
  "enabled": true,
  "kdThresholdK": 25,
  "kdUseCross": false,
  "drawdownPct": 15,
  "drawdownWindow": "52w",
  "sentimentMode": "OR",
  "fngEnabled": true,
  "fngThreshold": 40,
  "vixEnabled": true,
  "vixThreshold": 30,
  "cooldownHours": 24,
  "notes": "API Test Rule"
}'

response=$(curl -s -w "HTTPSTATUS:%{http_code}" -X POST "$BASE_URL/rules" \
  -H "Content-Type: application/json" \
  -d "$rule_data")
http_code=$(echo $response | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
body=$(echo $response | sed -e 's/HTTPSTATUS:.*//g')

if [ $http_code -eq 201 ]; then
    echo "✅ Create rule passed"
    echo "   Response: $body"
    # Extract rule ID for cleanup
    rule_id=$(echo $body | grep -o '"id":"[^"]*"' | cut -d'"' -f4)
    echo "   Created rule ID: $rule_id"
else
    echo "❌ Create rule failed (HTTP $http_code)"
    echo "   Response: $body"
fi

echo ""

# Test 4: Manual Scan
echo "📋 Test 4: Manual Scan"
response=$(curl -s -w "HTTPSTATUS:%{http_code}" -X POST "$BASE_URL/run/scan")
http_code=$(echo $response | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
body=$(echo $response | sed -e 's/HTTPSTATUS:.*//g')

if [ $http_code -eq 200 ]; then
    echo "✅ Manual scan passed"
    echo "   Response: $body"
else
    echo "❌ Manual scan failed (HTTP $http_code)"
    echo "   Response: $body"
fi

echo ""

# Test 5: Backtest
echo "📋 Test 5: Backtest"
response=$(curl -s -w "HTTPSTATUS:%{http_code}" "$BASE_URL/backtest?symbol=QQQ&weeks=12&drawdownPct=15")
http_code=$(echo $response | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
body=$(echo $response | sed -e 's/HTTPSTATUS:.*//g')

if [ $http_code -eq 200 ]; then
    echo "✅ Backtest passed"
    echo "   Response: $body"
else
    echo "❌ Backtest failed (HTTP $http_code)"
    echo "   Response: $body"
fi

echo ""

# Cleanup: Delete test rule if created
if [ ! -z "$rule_id" ]; then
    echo "🗑️  Cleaning up: Deleting test rule"
    response=$(curl -s -w "HTTPSTATUS:%{http_code}" -X DELETE "$BASE_URL/rules/$rule_id")
    http_code=$(echo $response | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
    
    if [ $http_code -eq 204 ] || [ $http_code -eq 200 ]; then
        echo "✅ Test rule deleted successfully"
    else
        echo "⚠️  Could not delete test rule (HTTP $http_code)"
    fi
fi

echo ""
echo "🎉 API testing completed!"
echo ""
echo "🔗 Useful URLs:"
echo "📚 API Documentation: http://localhost:3000/docs"
echo "🏠 API Root: http://localhost:3000/"
echo "❤️  Health Check: http://localhost:3000/api/healthz"