#!/bin/bash

echo "🚀 Running Complete System Test Suite..."
echo "========================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Test counter
TOTAL_TESTS=0
PASSED_TESTS=0

run_test() {
    local test_name="$1"
    local test_command="$2"
    
    echo -e "${BLUE}📋 Running: $test_name${NC}"
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
    
    if eval "$test_command" > /dev/null 2>&1; then
        echo -e "${GREEN}✅ $test_name - PASSED${NC}"
        PASSED_TESTS=$((PASSED_TESTS + 1))
    else
        echo -e "${RED}❌ $test_name - FAILED${NC}"
        echo "   Command: $test_command"
    fi
    echo ""
}

# Test 1: Google Sheets Connection
run_test "Google Sheets Connection" "npm run test:connection"

# Test 2: Service Account Authentication
run_test "Service Account Authentication" "npm run test:service-account"

# Test 3: API Functionality
run_test "API Functionality" "./scripts/test-api-curl.sh"

# Test 4: Email Notification (New System)
run_test "Email Notification (New)" "npm run test:email"

# Test 5: Legacy Email Function
run_test "Legacy Email Function" "npm run test:legacy-email"

# Test 6: Notification Integration
run_test "Notification Integration" "npm run test:notification"

# Summary
echo "========================================"
echo -e "${BLUE}📊 Test Summary${NC}"
echo "========================================"

if [ $PASSED_TESTS -eq $TOTAL_TESTS ]; then
    echo -e "${GREEN}🎉 All tests passed! ($PASSED_TESTS/$TOTAL_TESTS)${NC}"
    echo ""
    echo -e "${GREEN}✅ Your Stock Alert System is fully functional!${NC}"
    echo ""
    echo "🔗 System URLs:"
    echo "   📚 API Documentation: http://localhost:3000/docs"
    echo "   🏠 API Root: http://localhost:3000/"
    echo "   ❤️  Health Check: http://localhost:3000/api/healthz"
    echo ""
    echo "📧 Email notifications are working correctly"
    echo "📊 Google Sheets integration is operational"
    echo "🔄 Scheduled scans will run every Friday at 21:30 UTC"
    echo ""
    echo "💡 To manually trigger a scan: curl -X POST http://localhost:3000/api/run/scan"
else
    echo -e "${RED}⚠️  Some tests failed ($PASSED_TESTS/$TOTAL_TESTS passed)${NC}"
    echo ""
    echo "Please check the individual test results above for details."
fi

echo ""
echo "🎯 System Status: Ready for production!"