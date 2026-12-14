const express = require('express');
const mongoose = require('mongoose');
const { getTeacherModel } = require('../models/Teacher');

const router = express.Router();

router.post('/', async (req, res) => {
    const validationMessage = validateTeacherBody(req.body);
    if (validationMessage) return res.status(400).json({ message: validationMessage });

    try {
        const Teacher = getTeacherModel();
        const teacher = await Teacher.create(cleanTeacherBody(req.body));
        return res.status(201).json(teacher);
    } catch (error) {
        return sendDatabaseError(res, error);
    }
});

router.get('/', async (req, res) => {
    try {
        const Teacher = getTeacherModel();
        const teachers = await Teacher.find().sort({ _id: -1 });
        return res.status(200).json(teachers);
    } catch (error) {
        return sendDatabaseError(res, error);
    }
});

router.param('id', (req, res, next, id) => {
    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({ message: 'Invalid teacher ID' });
    }
    return next();
});

router.put('/:id', async (req, res) => {
    const validationMessage = validateTeacherBody(req.body);
    if (validationMessage) return res.status(400).json({ message: validationMessage });

    try {
        const Teacher = getTeacherModel();
        const teacher = await Teacher.findByIdAndUpdate(
            req.params.id,
            cleanTeacherBody(req.body),
            { new: true, runValidators: true }
        );

        if (!teacher) return res.status(404).json({ message: 'Teacher not found' });
        return res.status(200).json(teacher);
    } catch (error) {
        return sendDatabaseError(res, error);
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const Teacher = getTeacherModel();
        const teacher = await Teacher.findByIdAndDelete(req.params.id);

        if (!teacher) return res.status(404).json({ message: 'Teacher not found' });
        return res.status(200).json({ message: 'Teacher deleted successfully' });
    } catch (error) {
        return sendDatabaseError(res, error);
    }
});

function validateTeacherBody(body) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return 'Send a teacher object in the request body';
    }

    for (const field of ['name', 'email', 'department']) {
        if (typeof body[field] !== 'string' || !body[field].trim()) {
            return `${field} is required`;
        }
    }

    return null;
}

function cleanTeacherBody(body) {
    return {
        name: body.name.trim(),
        email: body.email.trim().toLowerCase(),
        department: body.department.trim()
    };
}

function sendDatabaseError(res, error) {
    if (error.name === 'ValidationError') {
        return res.status(400).json({ message: error.message });
    }

    if (error.code === 11000) {
        return res.status(409).json({ message: 'This email is already used by another teacher' });
    }

    console.error(`Teacher database request failed: ${error.message}`);
    return res.status(500).json({ message: 'Unable to complete teacher request' });
}

module.exports = router;
