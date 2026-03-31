#!/usr/bin/env python3
import json
import urllib.request
import urllib.error

user_data = {
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123",
    "phone": "9876543210",
    "dateOfBirth": "1995-01-15T00:00:00Z",
    "address": {
        "street": "123 Main St",
        "city": "Mumbai",
        "state": "Maharashtra",
        "zipCode": "400001",
        "country": "India"
    }
}

post_data = json.dumps(user_data).encode('utf-8')

try:
    request = urllib.request.Request(
        'http://localhost:5000/api/auth/register',
        data=post_data,
        headers={'Content-Type': 'application/json'}
    )
    
    with urllib.request.urlopen(request) as response:
        result = json.loads(response.read().decode('utf-8'))
        print("Registration successful!")
        print(json.dumps(result, indent=2))
        if result.get('data', {}).get('token'):
            print(f"\nToken: {result['data']['token'][:50]}...")
except urllib.error.HTTPError as e:
    error_response = json.loads(e.read().decode('utf-8'))
    print(f"HTTP Error {e.code}:")
    print(json.dumps(error_response, indent=2))
except Exception as e:
    print(f"Error: {e}")
