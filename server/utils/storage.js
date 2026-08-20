const fs = require('fs');
const path = require('path');
const os = require('os');

let DATA_DIR = path.join(__dirname, '../data');

// Safely ensure data directory exists, fallback to /tmp if read-only
try {
    if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
    }
} catch (e) {
    DATA_DIR = path.join(os.tmpdir(), 'medasist_data');
    try {
        if (!fs.existsSync(DATA_DIR)) {
            fs.mkdirSync(DATA_DIR, { recursive: true });
        }
    } catch (_) {}
}

const getFilePath = (filename) => {
    const defaultPath = path.join(__dirname, '../data', filename);
    if (fs.existsSync(defaultPath)) return defaultPath;
    return path.join(DATA_DIR, filename);
};

const readData = (filename) => {
    const filePath = getFilePath(filename);
    if (!fs.existsSync(filePath)) {
        return [];
    }
    try {
        const data = fs.readFileSync(filePath, 'utf8');
        return JSON.parse(data);
    } catch (err) {
        console.error(`Error reading ${filename}:`, err);
        return [];
    }
};

const writeData = (filename, data) => {
    if (!data) return false;
    try {
        const targetPath = path.join(DATA_DIR, filename);
        fs.writeFileSync(targetPath, JSON.stringify(data, null, 2));
        return true;
    } catch (err) {
        console.warn(`Write notice for ${filename}:`, err.message);
        return false;
    }
};

module.exports = { readData, writeData };
