import requests
import sys
import time
from datetime import datetime

class InspirationalImageAPITester:
    def __init__(self, base_url="https://leadership-visuals.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.generated_image_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, timeout=120):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=timeout)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=timeout)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=timeout)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {str(response_data)[:200]}...")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except requests.exceptions.Timeout:
            print(f"❌ Failed - Request timed out after {timeout} seconds")
            return False, {}
        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_api_root(self):
        """Test API root endpoint"""
        success, response = self.run_test(
            "API Root",
            "GET",
            "",
            200
        )
        return success

    def test_get_images_empty(self):
        """Test getting images when gallery is empty"""
        success, response = self.run_test(
            "Get Images (Empty)",
            "GET", 
            "images",
            200
        )
        if success and isinstance(response, list):
            print(f"   Found {len(response)} existing images")
            return True
        return success

    def test_generate_image(self):
        """Test image generation - this may take up to 60 seconds"""
        test_message = "Success is not final, failure is not fatal"
        
        success, response = self.run_test(
            "Generate Image (60s timeout)",
            "POST",
            "images/generate",
            200,
            data={"message": test_message},
            timeout=120  # Extended timeout for image generation
        )
        
        if success and 'id' in response:
            self.generated_image_id = response['id']
            print(f"   Generated image ID: {self.generated_image_id}")
            
            # Verify response structure
            required_fields = ['id', 'message', 'image_base64', 'created_at']
            missing_fields = [field for field in required_fields if field not in response]
            if missing_fields:
                print(f"❌ Missing fields in response: {missing_fields}")
                return False
            
            # Check if image_base64 is not empty
            if not response.get('image_base64'):
                print(f"❌ image_base64 field is empty")
                return False
                
            print(f"   Message: {response['message']}")
            print(f"   Image size: {len(response['image_base64'])} characters")
            return True
        
        return success

    def test_get_single_image(self):
        """Test getting a single image by ID"""
        if not self.generated_image_id:
            print("❌ Skipped - No image ID available")
            return False
            
        success, response = self.run_test(
            "Get Single Image",
            "GET",
            f"images/{self.generated_image_id}",
            200
        )
        
        if success:
            # Verify response structure
            required_fields = ['id', 'message', 'image_base64', 'created_at']
            missing_fields = [field for field in required_fields if field not in response]
            if missing_fields:
                print(f"❌ Missing fields in response: {missing_fields}")
                return False
        
        return success

    def test_get_images_with_data(self):
        """Test getting images after generation"""
        success, response = self.run_test(
            "Get Images (With Data)",
            "GET",
            "images", 
            200
        )
        
        if success and isinstance(response, list):
            print(f"   Found {len(response)} images in gallery")
            if len(response) > 0:
                # Check first image structure
                first_image = response[0]
                required_fields = ['id', 'message', 'image_base64', 'created_at']
                missing_fields = [field for field in required_fields if field not in first_image]
                if missing_fields:
                    print(f"❌ Missing fields in first image: {missing_fields}")
                    return False
            return True
        
        return success

    def test_delete_image(self):
        """Test deleting an image"""
        if not self.generated_image_id:
            print("❌ Skipped - No image ID available")
            return False
            
        success, response = self.run_test(
            "Delete Image",
            "DELETE",
            f"images/{self.generated_image_id}",
            200
        )
        return success

    def test_get_deleted_image(self):
        """Test getting a deleted image (should return 404)"""
        if not self.generated_image_id:
            print("❌ Skipped - No image ID available")
            return False
            
        success, response = self.run_test(
            "Get Deleted Image (404)",
            "GET",
            f"images/{self.generated_image_id}",
            404
        )
        return success

def main():
    print("🚀 Starting Inspirational Image Generator API Tests")
    print("=" * 60)
    
    # Setup
    tester = InspirationalImageAPITester()
    
    # Run tests in sequence
    tests = [
        tester.test_api_root,
        tester.test_get_images_empty,
        tester.test_generate_image,  # This is the critical test - may take 60+ seconds
        tester.test_get_single_image,
        tester.test_get_images_with_data,
        tester.test_delete_image,
        tester.test_get_deleted_image
    ]
    
    for test in tests:
        test()
        time.sleep(1)  # Brief pause between tests
    
    # Print results
    print("\n" + "=" * 60)
    print(f"📊 Tests completed: {tester.tests_passed}/{tester.tests_run}")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print(f"❌ {tester.tests_run - tester.tests_passed} tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())