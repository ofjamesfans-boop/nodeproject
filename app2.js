const express = require('express');

const app = express();
app.use(express.json());

// In-memory student records, as shown in the reference example.
let students = [
    { id: 1, name: 'Wilfred', course: 'BSIT' },
    { id: 2, name: 'Mark Leonard', course: 'BSIT' }
];
let nextId = 3;

function parseStudentId(value) {
    const id = Number(value);
    return Number.isInteger(id) && id > 0 ? id : null;
}

function validateStudentFields(body, { partial = false } = {}) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return 'Request body must be a JSON object.';
    }

    const fields = ['name', 'course'];
    const providedFields = fields.filter((field) => body[field] !== undefined);

    if ((!partial && providedFields.length !== fields.length) ||
        (partial && providedFields.length === 0)) {
        return partial
            ? 'Provide at least one field: name or course.'
            : 'Both name and course are required.';
    }

    for (const field of providedFields) {
        if (typeof body[field] !== 'string' || body[field].trim() === '') {
            return `${field} must be a non-empty string.`;
        }
    }

    return null;
}

function getStudentIndex(req, res) {
    const id = parseStudentId(req.params.id);
    if (id === null) {
        res.status(400).json({ message: 'Invalid student ID.' });
        return -1;
    }

    const index = students.findIndex((student) => student.id === id);
    if (index === -1) {
        res.status(404).json({ message: 'Student not found.' });
        return -1;
    }

    return index;
}

app.get('/api/students', (req, res) => {
    res.status(200).json(students);
});

app.get('/api/students/:id', (req, res) => {
    const index = getStudentIndex(req, res);
    if (index !== -1) res.status(200).json(students[index]);
});

app.post('/api/students', (req, res) => {
    const validationError = validateStudentFields(req.body);
    if (validationError) return res.status(400).json({ message: validationError });

    const student = {
        id: nextId++,
        name: req.body.name.trim(),
        course: req.body.course.trim()
    };
    students.push(student);
    return res.status(201).location(`/api/students/${student.id}`).json(student);
});

app.put('/api/students/:id', (req, res) => {
    const validationError = validateStudentFields(req.body);
    if (validationError) return res.status(400).json({ message: validationError });

    const index = getStudentIndex(req, res);
    if (index === -1) return;

    students[index] = {
        id: students[index].id,
        name: req.body.name.trim(),
        course: req.body.course.trim()
    };
    return res.status(200).json(students[index]);
});

app.patch('/api/students/:id', (req, res) => {
    const validationError = validateStudentFields(req.body, { partial: true });
    if (validationError) return res.status(400).json({ message: validationError });

    const index = getStudentIndex(req, res);
    if (index === -1) return;

    for (const field of ['name', 'course']) {
        if (req.body[field] !== undefined) students[index][field] = req.body[field].trim();
    }
    return res.status(200).json(students[index]);
});

app.delete('/api/students/:id', (req, res) => {
    const index = getStudentIndex(req, res);
    if (index === -1) return;

    const [deletedStudent] = students.splice(index, 1);
    return res.status(200).json({ message: 'Student deleted.', student: deletedStudent });
});

app.get('/home', (req, res) => {
    res.send('Welcome to my page');
});

app.use((req, res) => {
    res.status(404).json({ message: 'Endpoint not found.' });
});

app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        return res.status(400).json({ message: 'Request body contains invalid JSON.' });
    }
    return next(err);
});

if (require.main === module) {
    const port = Number(process.env.PORT) || 3000;
    app.listen(port, () => {
        console.log(`Server is running on http://localhost:${port}`);
    });
}

module.exports = app;
