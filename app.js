// JCE - Finals Module 7 Assignment #1: Express JS and MongoDB.
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const crypto = require('crypto');
const Student = require('./models/Student');
const { getTeacherModel } = require('./models/Teacher');
const studentRoute = require('./routes/studentRoute');
const teacherRoute = require('./routes/teacherRoute');

const app = express();
const sessions = new Set();
const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/StudentDB';
const studentPage = path.join(__dirname, 'students.html');

app.disable('x-powered-by');
app.use(express.json({ limit: '64kb' }));

function hasSession(req) {
    const token = req.headers.cookie?.match(/(?:^|;\s*)studentSession=([a-f0-9]+)/)?.[1];
    return Boolean(token && sessions.has(token));
}

app.post('/api/login', (req, res) => {
    const { username, password } = req.body || {};
    const expectedUsername = process.env.ADMIN_USERNAME || 'admin';
    const expectedPassword = process.env.ADMIN_PASSWORD || 'admin';
    if (username !== expectedUsername || password !== expectedPassword) {
        return res.status(401).json({ message: 'Incorrect username or password' });
    }

    const token = crypto.randomBytes(32).toString('hex');
    sessions.add(token);
    res.setHeader('Set-Cookie', `studentSession=${token}; HttpOnly; SameSite=Lax; Path=/`);
    return res.status(200).json({ message: 'Login successful' });
});

app.post('/api/logout', (req, res) => {
    const token = req.headers.cookie?.match(/(?:^|;\s*)studentSession=([a-f0-9]+)/)?.[1];
    if (token) sessions.delete(token);
    res.setHeader('Set-Cookie', 'studentSession=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0');
    return res.status(200).json({ message: 'Logged out' });
});

app.get('/login', (req, res, next) => {
    res.sendFile(path.join(__dirname, 'login.html'), error => {
        if (error) next(error);
    });
});

app.get(['/', '/students', '/students.html'], (req, res, next) => {
    if (!hasSession(req)) return res.redirect('/login');
    res.sendFile(studentPage, error => {
        if (error) next(error);
    });
});

app.use('/api/students', (req, res, next) => {
    if (!hasSession(req)) return res.status(401).json({ message: 'Please log in to continue' });
    return next();
});
app.use('/api/students', studentRoute);

app.use('/api/teachers', (req, res, next) => {
    if (!hasSession(req)) return res.status(401).json({ message: 'Please log in to continue' });
    return next();
});
app.use('/api/teachers', teacherRoute);

app.use((req, res) => {
    return res.status(404).json({ message: 'Route not found' });
});

app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);

    if (error instanceof SyntaxError && 'body' in error) {
        return res.status(400).json({ message: 'Invalid JSON data' });
    }
    if (error.type === 'entity.too.large') {
        return res.status(413).json({ message: 'Request body must be 64 KB or smaller' });
    }

    console.error(`Unable to process request: ${error.message}`);
    return res.status(500).json({ message: 'Unable to process request' });
});

async function connectToDatabase() {
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
    await Student.init();
    await getTeacherModel().init();
    console.log(`Connected to MongoDB database "${mongoose.connection.name}"`);
}

async function seedStudents() {
    const students = [
        {
            name: 'Evangelista, James C.',
            email: 'james.cevangelista@example.com',
            courseSection: 'ELECTIVE 3 / BSIT 4A',
            yearLevel: 4
        }
    ];

    for (const student of students) {
        await Student.collection.updateOne(
            { email: student.email },
            { $set: student, $unset: { course: '' } },
            { upsert: true }
        );
    }

    console.log('James C Evangelista is ready in the student database.');
}

async function startServer() {
    await connectToDatabase();
    await seedStudents();

    const port = Number(process.env.PORT) || 3000;
    return app.listen(port, () => {
        console.log(`Student Management System: http://localhost:${port}`);
    });
}

if (require.main === module) {
    startServer().catch(error => {
        console.error(`Unable to start Student Management System: ${error.message}`);
        console.error('Make sure MongoDB is running, or set MONGODB_URI in your environment.');
        process.exitCode = 1;
    });
}

module.exports = { app, connectToDatabase, seedStudents, startServer };
