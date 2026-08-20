const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const users = [
    {
        "id": "1770036626813",
        "name": "giri",
        "email": "giri@gmail.com",
        "loginId": "giri123",
        "password": "$2b$10$dCB.4qvft6g7xjDqBb2jc.lHDZNO0lp6.VDOHHeXOHUHyQkAIK5Nu",
        "age": "",
        "gender": "",
        "bloodGroup": "",
        "phone": ""
    }
];

const identifier = 'giri123';
const password = '12345678';
const JWT_SECRET = 'medasist_secret_key_123';

async function testLogin() {
    try {
        console.log('Searching for user...');
        const user = users.find(u => u.email === identifier || u.loginId === identifier);
        if (!user) {
            console.log('User not found');
            return;
        }
        console.log('User found:', user.loginId);

        console.log('Comparing password...');
        const isMatch = await bcrypt.compare(password, user.password);
        console.log('Password match:', isMatch);

        if (!isMatch) {
            console.log('Invalid Credentials');
            return;
        }

        console.log('Signing JWT...');
        const payload = { user: { id: user.id } };
        jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' }, (err, token) => {
            if (err) {
                console.error('JWT Error:', err);
                return;
            }
            console.log('Login successful, token generated');
        });
    } catch (err) {
        console.error('Catch Error:', err.message);
    }
}

testLogin();
