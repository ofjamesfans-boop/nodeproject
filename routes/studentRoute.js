const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const Student = require('../models/Student');

// JCE - MongoDB CRUD routes for the Student Management System.
const router = express.Router();

// CREATE - POST /api/students
router.post('/', async (req, res) => {
    const validationMessage = validateStudentBody(req.body);
    if (validationMessage) {
        return res.status(400).json({ message: validationMessage });
    }

    try {
        const studentData = cleanStudentBody(req.body);
        const existingStudent = await Student.exists({ email: studentData.email });

        if (existingStudent) {
            return res.status(409).json({
                message: 'This email is already used by another student'
            });
        }

        const student = await Student.create(studentData);
        return res.status(201).json(student);
    } catch (error) {
        return sendDatabaseError(res, error);
    }
});

// READ (all) - GET /api/students
router.get('/', async (req, res) => {
    // Browser navigation gets the student page; API clients get JSON.
    const acceptHeader = req.get('Accept') || '';
    if (acceptHeader.includes('text/html')) {
        return res.sendFile(path.join(__dirname, '..', 'students.html'));
    }

    try {
        const students = await Student.find().sort({ _id: -1 });
        return res.status(200).json(students);
    } catch (error) {
        return sendDatabaseError(res, error);
    }
});

// Validate the MongoDB ID before the GET, PUT, or DELETE route runs.
router.param('id', (req, res, next, id) => {
    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({ message: 'Invalid student ID' });
    }
    return next();
});

// READ (one) - GET /api/students/:id
router.get('/:id', async (req, res) => {
    try {
        const student = await Student.findById(req.params.id);
        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }
        return res.status(200).json(student);
    } catch (error) {
        return sendDatabaseError(res, error);
    }
});

// UPDATE - PUT /api/students/:id
router.put('/:id', async (req, res) => {
    const validationMessage = validateStudentBody(req.body);
    if (validationMessage) {
        return res.status(400).json({ message: validationMessage });
    }

    try {
        const studentData = cleanStudentBody(req.body);
        const duplicateStudent = await Student.exists({
            email: studentData.email,
            _id: { $ne: req.params.id }
        });

        if (duplicateStudent) {
            return res.status(409).json({
                message: 'This email is already used by another student'
            });
        }

        const student = await Student.findByIdAndUpdate(
            req.params.id,
            studentData,
            { returnDocument: 'after', runValidators: true }
        );

        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }
        return res.status(200).json(student);
    } catch (error) {
        return sendDatabaseError(res, error);
    }
});

// DELETE - DELETE /api/students/:id
router.delete('/:id', async (req, res) => {
    try {
        const student = await Student.findByIdAndDelete(req.params.id);
        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }
        return res.status(200).json({ message: 'Student deleted successfully' });
    } catch (error) {
        return sendDatabaseError(res, error);
    }
});

function validateStudentBody(body) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return 'Send a student object in the request body';
    }

    for (const field of ['name', 'email', 'courseSection']) {
        if (typeof body[field] !== 'string' || !body[field].trim()) {
            return `${field} is required`;
        }
    }

    if (!Number.isInteger(body.yearLevel)) {
        return 'yearLevel must be a whole number';
    }

    return null;
}

function cleanStudentBody(body) {
    return {
        name: body.name.trim(),
        email: body.email.trim().toLowerCase(),
        courseSection: body.courseSection.trim(),
        yearLevel: body.yearLevel
    };
}

function sendDatabaseError(res, error) {
    if (error.name === 'ValidationError') {
        return res.status(400).json({ message: error.message });
    }

    // The unique MongoDB index also protects against simultaneous requests.
    if (error.code === 11000) {
        return res.status(409).json({
            message: 'This email is already used by another student'
        });
    }

    console.error(`Student database request failed: ${error.message}`);
    return res.status(500).json({ message: 'Unable to complete student request' });
}

module.exports = router;
