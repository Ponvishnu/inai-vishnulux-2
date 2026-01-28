#!/usr/bin/env python3
"""
Backend API Testing for Inai Couples Mobile App
Tests all 11 API endpoints with realistic data
"""

import requests
import json
import time
from datetime import datetime, timedelta
import uuid

# Backend URL from frontend/.env
BACKEND_URL = "https://yuvan-app.preview.emergentagent.com"

class InaiAPITester:
    def __init__(self):
        self.session = requests.Session()
        self.test_results = {}
        self.test_data = {
            'user1_email': 'sarah.johnson@example.com',
            'user2_email': 'mike.chen@example.com',
            'user1_mobile': '+1234567890',
            'user2_mobile': '+1987654321',
            'user1_name': 'Sarah Johnson',
            'user2_name': 'Mike Chen',
            'user1_dob': '1995-03-15',
            'user2_dob': '1993-07-22'
        }
        self.user1_id = None
        self.user2_id = None
        self.user1_partner_code = None
        self.user2_partner_code = None
        self.otp_user1 = None
        self.otp_user2 = None

    def log_test(self, test_name, success, message, response_data=None):
        """Log test results"""
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}: {message}")
        
        self.test_results[test_name] = {
            'success': success,
            'message': message,
            'response_data': response_data,
            'timestamp': datetime.now().isoformat()
        }

    def test_health_check(self):
        """Test 1: Health check endpoint"""
        try:
            response = self.session.get(f"{BACKEND_URL}/health", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('status') == 'healthy':
                    self.log_test("Health Check", True, "Backend is healthy", data)
                    return True
                else:
                    self.log_test("Health Check", False, f"Unexpected health status: {data}")
                    return False
            else:
                self.log_test("Health Check", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Health Check", False, f"Connection error: {str(e)}")
            return False

    def test_email_verification(self):
        """Test 2: Email verification (send OTP)"""
        try:
            # Test User 1
            payload = {"email": self.test_data['user1_email']}
            response = self.session.post(f"{BACKEND_URL}/api/auth/verify-email", 
                                       json=payload, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and 'otp' in data:
                    self.otp_user1 = data['otp']
                    self.log_test("Email Verification User1", True, 
                                f"OTP sent successfully. OTP: {self.otp_user1}", data)
                else:
                    self.log_test("Email Verification User1", False, 
                                f"Missing success or OTP in response: {data}")
                    return False
            else:
                self.log_test("Email Verification User1", False, 
                            f"HTTP {response.status_code}: {response.text}")
                return False

            # Test User 2
            payload = {"email": self.test_data['user2_email']}
            response = self.session.post(f"{BACKEND_URL}/api/auth/verify-email", 
                                       json=payload, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and 'otp' in data:
                    self.otp_user2 = data['otp']
                    self.log_test("Email Verification User2", True, 
                                f"OTP sent successfully. OTP: {self.otp_user2}", data)
                    return True
                else:
                    self.log_test("Email Verification User2", False, 
                                f"Missing success or OTP in response: {data}")
                    return False
            else:
                self.log_test("Email Verification User2", False, 
                            f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Email Verification", False, f"Error: {str(e)}")
            return False

    def test_otp_verification(self):
        """Test 3: OTP verification"""
        if not self.otp_user1 or not self.otp_user2:
            self.log_test("OTP Verification", False, "No OTPs available from email verification")
            return False
            
        try:
            # Test User 1 OTP
            payload = {
                "email": self.test_data['user1_email'],
                "otp": self.otp_user1
            }
            response = self.session.post(f"{BACKEND_URL}/api/auth/verify-otp", 
                                       json=payload, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success'):
                    self.log_test("OTP Verification User1", True, "OTP verified successfully", data)
                else:
                    self.log_test("OTP Verification User1", False, f"OTP verification failed: {data}")
                    return False
            else:
                self.log_test("OTP Verification User1", False, 
                            f"HTTP {response.status_code}: {response.text}")
                return False

            # Test User 2 OTP
            payload = {
                "email": self.test_data['user2_email'],
                "otp": self.otp_user2
            }
            response = self.session.post(f"{BACKEND_URL}/api/auth/verify-otp", 
                                       json=payload, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success'):
                    self.log_test("OTP Verification User2", True, "OTP verified successfully", data)
                    return True
                else:
                    self.log_test("OTP Verification User2", False, f"OTP verification failed: {data}")
                    return False
            else:
                self.log_test("OTP Verification User2", False, 
                            f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("OTP Verification", False, f"Error: {str(e)}")
            return False

    def test_mobile_verification(self):
        """Test 4: Mobile number verification"""
        try:
            # Test User 1 Mobile
            payload = {
                "email": self.test_data['user1_email'],
                "mobile": self.test_data['user1_mobile'],
                "country_code": "+1"
            }
            response = self.session.post(f"{BACKEND_URL}/api/auth/verify-mobile", 
                                       json=payload, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success'):
                    self.log_test("Mobile Verification User1", True, "Mobile verified successfully", data)
                else:
                    self.log_test("Mobile Verification User1", False, f"Mobile verification failed: {data}")
                    return False
            else:
                self.log_test("Mobile Verification User1", False, 
                            f"HTTP {response.status_code}: {response.text}")
                return False

            # Test User 2 Mobile
            payload = {
                "email": self.test_data['user2_email'],
                "mobile": self.test_data['user2_mobile'],
                "country_code": "+1"
            }
            response = self.session.post(f"{BACKEND_URL}/api/auth/verify-mobile", 
                                       json=payload, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success'):
                    self.log_test("Mobile Verification User2", True, "Mobile verified successfully", data)
                    return True
                else:
                    self.log_test("Mobile Verification User2", False, f"Mobile verification failed: {data}")
                    return False
            else:
                self.log_test("Mobile Verification User2", False, 
                            f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Mobile Verification", False, f"Error: {str(e)}")
            return False

    def test_profile_creation(self):
        """Test 5: Profile creation"""
        try:
            # Test User 1 Profile
            payload = {
                "email": self.test_data['user1_email'],
                "username": self.test_data['user1_name'],
                "dob": self.test_data['user1_dob'],
                "profile_photo_url": "https://example.com/sarah.jpg"
            }
            response = self.session.post(f"{BACKEND_URL}/api/auth/create-profile", 
                                       json=payload, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and 'user_id' in data and 'partner_code' in data:
                    self.user1_id = data['user_id']
                    self.user1_partner_code = data['partner_code']
                    self.log_test("Profile Creation User1", True, 
                                f"Profile created. User ID: {self.user1_id}, Partner Code: {self.user1_partner_code}", data)
                else:
                    self.log_test("Profile Creation User1", False, f"Missing required fields: {data}")
                    return False
            else:
                self.log_test("Profile Creation User1", False, 
                            f"HTTP {response.status_code}: {response.text}")
                return False

            # Test User 2 Profile
            payload = {
                "email": self.test_data['user2_email'],
                "username": self.test_data['user2_name'],
                "dob": self.test_data['user2_dob'],
                "profile_photo_url": "https://example.com/mike.jpg"
            }
            response = self.session.post(f"{BACKEND_URL}/api/auth/create-profile", 
                                       json=payload, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and 'user_id' in data and 'partner_code' in data:
                    self.user2_id = data['user_id']
                    self.user2_partner_code = data['partner_code']
                    self.log_test("Profile Creation User2", True, 
                                f"Profile created. User ID: {self.user2_id}, Partner Code: {self.user2_partner_code}", data)
                    return True
                else:
                    self.log_test("Profile Creation User2", False, f"Missing required fields: {data}")
                    return False
            else:
                self.log_test("Profile Creation User2", False, 
                            f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Profile Creation", False, f"Error: {str(e)}")
            return False

    def test_partner_connect(self):
        """Test 6: Partner connection"""
        if not self.user1_id or not self.user2_id or not self.user1_partner_code or not self.user2_partner_code:
            self.log_test("Partner Connect", False, "Missing user IDs or partner codes")
            return False
            
        try:
            # Connect User 1 to User 2
            payload = {
                "user_id": self.user1_id,
                "partner_code": self.user2_partner_code
            }
            response = self.session.post(f"{BACKEND_URL}/api/partner/connect", 
                                       json=payload, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and 'partner' in data:
                    partner_info = data['partner']
                    if partner_info.get('user_id') == self.user2_id:
                        self.log_test("Partner Connect", True, 
                                    f"Partners connected successfully. Partner: {partner_info['username']}", data)
                        return True
                    else:
                        self.log_test("Partner Connect", False, f"Wrong partner connected: {partner_info}")
                        return False
                else:
                    self.log_test("Partner Connect", False, f"Connection failed: {data}")
                    return False
            else:
                self.log_test("Partner Connect", False, 
                            f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Partner Connect", False, f"Error: {str(e)}")
            return False

    def test_get_user_profile(self):
        """Test 7: Get user profile"""
        if not self.user1_id:
            self.log_test("Get User Profile", False, "No user ID available")
            return False
            
        try:
            response = self.session.get(f"{BACKEND_URL}/api/user/{self.user1_id}", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and 'user' in data:
                    user_info = data['user']
                    partner_info = data.get('partner')
                    
                    # Verify user data
                    if (user_info.get('email') == self.test_data['user1_email'] and
                        user_info.get('username') == self.test_data['user1_name']):
                        
                        # Verify partner connection
                        if partner_info and partner_info.get('user_id') == self.user2_id:
                            self.log_test("Get User Profile", True, 
                                        f"Profile retrieved with partner info. User: {user_info['username']}, Partner: {partner_info['username']}", data)
                            return True
                        else:
                            self.log_test("Get User Profile", False, f"Partner info missing or incorrect: {partner_info}")
                            return False
                    else:
                        self.log_test("Get User Profile", False, f"User data mismatch: {user_info}")
                        return False
                else:
                    self.log_test("Get User Profile", False, f"Missing user data: {data}")
                    return False
            else:
                self.log_test("Get User Profile", False, 
                            f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Get User Profile", False, f"Error: {str(e)}")
            return False

    def test_countdown_api(self):
        """Test 8: Countdown calculation"""
        if not self.user1_id:
            self.log_test("Countdown API", False, "No user ID available")
            return False
            
        try:
            response = self.session.get(f"{BACKEND_URL}/api/countdown/{self.user1_id}", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success'):
                    countdown = data.get('countdown')
                    if countdown:
                        # Should show partner's birthday countdown
                        if countdown.get('type') == 'birthday' and 'days_until' in countdown:
                            self.log_test("Countdown API", True, 
                                        f"Countdown calculated: {countdown['title']} in {countdown['days_until']} days", data)
                            return True
                        else:
                            self.log_test("Countdown API", True, 
                                        f"Countdown calculated: {countdown}", data)
                            return True
                    else:
                        self.log_test("Countdown API", True, "No upcoming events found", data)
                        return True
                else:
                    self.log_test("Countdown API", False, f"API call failed: {data}")
                    return False
            else:
                self.log_test("Countdown API", False, 
                            f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Countdown API", False, f"Error: {str(e)}")
            return False

    def test_todo_creation(self):
        """Test 9: Todo creation"""
        if not self.user1_id:
            self.log_test("Todo Creation", False, "No user ID available")
            return False
            
        try:
            # Create a romantic todo
            tomorrow = (datetime.now() + timedelta(days=1)).strftime("%Y-%m-%d")
            payload = {
                "user_id": self.user1_id,
                "title": "Plan romantic dinner",
                "description": "Book restaurant and buy flowers for anniversary celebration",
                "date": tomorrow,
                "time": "19:00",
                "emoji": "💕",
                "remind_before_days": 1
            }
            response = self.session.post(f"{BACKEND_URL}/api/todos/create", 
                                       json=payload, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and 'todo_id' in data:
                    self.todo_id = data['todo_id']
                    self.log_test("Todo Creation", True, 
                                f"Todo created successfully. ID: {self.todo_id}", data)
                    return True
                else:
                    self.log_test("Todo Creation", False, f"Todo creation failed: {data}")
                    return False
            else:
                self.log_test("Todo Creation", False, 
                            f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Todo Creation", False, f"Error: {str(e)}")
            return False

    def test_get_todos(self):
        """Test 10: Get all todos"""
        if not self.user1_id:
            self.log_test("Get Todos", False, "No user ID available")
            return False
            
        try:
            response = self.session.get(f"{BACKEND_URL}/api/todos/{self.user1_id}", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and 'todos' in data:
                    todos = data['todos']
                    if len(todos) > 0:
                        # Verify our created todo is in the list
                        found_todo = False
                        for todo in todos:
                            if todo.get('title') == "Plan romantic dinner":
                                found_todo = True
                                break
                        
                        if found_todo:
                            self.log_test("Get Todos", True, 
                                        f"Retrieved {len(todos)} todos including our created todo", data)
                            return True
                        else:
                            self.log_test("Get Todos", False, f"Created todo not found in list: {todos}")
                            return False
                    else:
                        self.log_test("Get Todos", True, "No todos found (empty list)", data)
                        return True
                else:
                    self.log_test("Get Todos", False, f"Invalid response format: {data}")
                    return False
            else:
                self.log_test("Get Todos", False, 
                            f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Get Todos", False, f"Error: {str(e)}")
            return False

    def test_update_countdown_event(self):
        """Test 11: Update countdown event"""
        if not self.user1_id:
            self.log_test("Update Countdown Event", False, "No user ID available")
            return False
            
        try:
            # Add a custom anniversary event
            anniversary_date = (datetime.now() + timedelta(days=30)).strftime("%Y-%m-%d")
            payload = {
                "user_id": self.user1_id,
                "countdown_type": "anniversary",
                "custom_date": anniversary_date,
                "custom_title": "Our First Anniversary"
            }
            response = self.session.post(f"{BACKEND_URL}/api/events/update-countdown", 
                                       json=payload, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success'):
                    self.log_test("Update Countdown Event", True, 
                                f"Anniversary event added for {anniversary_date}", data)
                    return True
                else:
                    self.log_test("Update Countdown Event", False, f"Event update failed: {data}")
                    return False
            else:
                self.log_test("Update Countdown Event", False, 
                            f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Update Countdown Event", False, f"Error: {str(e)}")
            return False

    def run_all_tests(self):
        """Run all backend API tests in sequence"""
        print("🚀 Starting Inai Couples Mobile App Backend API Tests")
        print(f"🔗 Backend URL: {BACKEND_URL}")
        print("=" * 80)
        
        # Test sequence as specified in the review request
        tests = [
            ("Health Check", self.test_health_check),
            ("Email Verification", self.test_email_verification),
            ("OTP Verification", self.test_otp_verification),
            ("Mobile Verification", self.test_mobile_verification),
            ("Profile Creation", self.test_profile_creation),
            ("Partner Connect", self.test_partner_connect),
            ("Get User Profile", self.test_get_user_profile),
            ("Countdown API", self.test_countdown_api),
            ("Todo Creation", self.test_todo_creation),
            ("Get Todos", self.test_get_todos),
            ("Update Countdown Event", self.test_update_countdown_event)
        ]
        
        passed = 0
        failed = 0
        
        for test_name, test_func in tests:
            print(f"\n🧪 Running {test_name}...")
            try:
                if test_func():
                    passed += 1
                else:
                    failed += 1
            except Exception as e:
                print(f"❌ FAIL {test_name}: Unexpected error - {str(e)}")
                failed += 1
            
            # Small delay between tests
            time.sleep(0.5)
        
        # Summary
        print("\n" + "=" * 80)
        print("📊 TEST SUMMARY")
        print("=" * 80)
        print(f"✅ Passed: {passed}")
        print(f"❌ Failed: {failed}")
        print(f"📈 Success Rate: {(passed/(passed+failed)*100):.1f}%")
        
        if failed > 0:
            print("\n🔍 FAILED TESTS:")
            for test_name, result in self.test_results.items():
                if not result['success']:
                    print(f"   ❌ {test_name}: {result['message']}")
        
        return passed, failed, self.test_results

if __name__ == "__main__":
    tester = InaiAPITester()
    passed, failed, results = tester.run_all_tests()
    
    # Save detailed results to file
    with open('/app/backend_test_results.json', 'w') as f:
        json.dump(results, f, indent=2)
    
    print(f"\n💾 Detailed results saved to: /app/backend_test_results.json")