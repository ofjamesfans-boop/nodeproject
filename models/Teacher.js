const mongoose = require('mongoose');

const teacherSchema = new mongoose.Schema({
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
    department: {
        type: String,
        required: [true, 'Department or subject is required'],
        trim: true,
        maxlength: [120, 'Department or subject cannot exceed 120 characters']
    }
}, { timestamps: true });

function getTeacherModel() {
    const databaseName = process.env.TEACHER_DB_NAME || 'TeacherDB';
    const teacherDatabase = mongoose.connection.useDb(databaseName, { useCache: true });
    return teacherDatabase.models.Teacher || teacherDatabase.model('Teacher', teacherSchema);
}

module.exports = { getTeacherModel };
