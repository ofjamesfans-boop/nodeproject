const mongoose = require('mongoose');

// JCE - Student records for the Finals Module 7 assignment.
const studentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true,
        maxlength: [100, 'Name cannot exceed 100 characters']
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        trim: true,
        lowercase: true,
        unique: true,
        maxlength: [254, 'Email cannot exceed 254 characters'],
        match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address']
    },
    courseSection: {
        type: String,
        required: [true, 'Course and section are required'],
        trim: true,
        maxlength: [120, 'Course and section cannot exceed 120 characters']
    },
    yearLevel: {
        type: Number,
        required: [true, 'Year level is required'],
        min: [1, 'Year level must be at least 1'],
        validate: {
            validator: Number.isInteger,
            message: 'Year level must be a whole number'
        }
    }
}, { timestamps: true });

module.exports = mongoose.models.Student || mongoose.model('Student', studentSchema);
