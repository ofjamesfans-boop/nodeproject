const mongoose = require('mongoose');

// JCE - Submission details stored in the MongoDB assignments collection.
const assignmentSchema = new mongoose.Schema({
    studentName: {
        type: String,
        required: true,
        trim: true
    },
    courseSection: {
        type: String,
        required: true,
        trim: true
    },
    assignment: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    assignmentTitle: {
        type: String,
        required: true,
        trim: true
    }
}, { timestamps: true });

module.exports = mongoose.models.Assignment
    || mongoose.model('Assignment', assignmentSchema);
