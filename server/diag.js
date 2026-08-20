try {
    console.log('Checking bcryptjs...');
    const bcrypt = require('bcryptjs');
    console.log('bcryptjs loaded');

    console.log('Checking jsonwebtoken...');
    const jwt = require('jsonwebtoken');
    console.log('jsonwebtoken loaded');

    console.log('Checking User model...');
    const User = require('./models/User');
    console.log('User model loaded');

    console.log('Checking storage utils...');
    const { readData, writeData } = require('./utils/storage');
    console.log('Storage utils loaded');

    console.log('Checking DB connection function...');
    const { checkConnection } = require('./utils/db');
    console.log('Connection check:', checkConnection());

    console.log('\n--- Testing ASYNC bcrypt ---');
    bcrypt.genSalt(10, (err, salt) => {
        if (err) console.error('genSalt err:', err);
        else {
            console.log('genSalt success');
            bcrypt.hash('test', salt, (err, hash) => {
                if (err) console.error('hash err:', err);
                else console.log('hash success');
            });
        }
    });

    console.log('\n--- Testing PROMISE bcrypt ---');
    bcrypt.genSalt(10)
        .then(salt => {
            console.log('genSalt promise success');
            return bcrypt.hash('test', salt);
        })
        .then(hash => console.log('hash promise success'))
        .catch(err => console.error('bcrypt promise failure:', err));

    console.log('\n--- Testing JWT signing ---');
    jwt.sign({ test: 1 }, 'secret', { expiresIn: '1h' }, (err, token) => {
        if (err) console.error('JWT Signing failed:', err);
        else console.log('JWT signing successful');
    });

} catch (err) {
    console.error('DIAGNOSTIC FAILED:', err);
    console.error('Stack:', err.stack);
}
