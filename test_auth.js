const fetch = require('node-fetch');

async function testAuth() {
  try {
    // Test register
    console.log('Testing registration...');
    const registerRes = await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'testuser',
        email: 'test@example.com',
        password: 'testpass'
      })
    });
    const registerData = await registerRes.json();
    console.log('Register response:', registerData);

    if (!registerRes.ok) {
      console.log('Registration failed');
      return;
    }

    // Test login
    console.log('Testing login...');
    const loginRes = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'testpass'
      })
    });
    const loginData = await loginRes.json();
    console.log('Login response:', loginData);

  } catch (error) {
    console.error('Test failed:', error);
  }
}

testAuth();
