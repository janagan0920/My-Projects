const fetch = require('node-fetch');
const fs = require('fs');
const path = require('path');

async function testSignupPersistence() {
    const signupData = {
        name: 'Persistence Test',
        email: `test_${Date.now()}@test.com`,
        password: 'password123',
        loginId: `testuser_${Date.now()}`
    };

    try {
        console.log('--- Phase 1: Signup ---');
        console.log('Sending signup request...', signupData.email);
        const res = await fetch('http://localhost:5000/api/auth/signup', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(signupData)
        });
        const data = await res.json();

        if (!res.ok) {
            console.error('Signup failed:', data);
            return;
        }
        console.log('Signup successful. Token received.');

        console.log('\n--- Phase 2: Verify File ---');
        const usersPath = path.join(__dirname, 'data', 'users.json');
        const users = JSON.parse(fs.readFileSync(usersPath, 'utf8'));
        const found = users.find(u => u.email === signupData.email);

        if (found) {
            console.log('SUCCESS: User found in users.json:', found.loginId);
        } else {
            console.error('FAILURE: User NOT found in users.json');
            console.log('Current users in file:', users.map(u => u.email));
        }

    } catch (err) {
        console.error('Test error:', err.message);
    }
}

testSignupPersistence();
