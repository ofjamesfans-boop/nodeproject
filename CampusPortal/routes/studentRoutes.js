const router = require('express').Router();

const students = [
  {
    id: 1,
    name: 'Juan Dela Cruz',
    course: 'BSIT'
  },
  {
    id: 2,
    name: 'Maria Santos',
    course: 'BSCS'
  }
];

router.get('/', (req, res) => {
  res.json(students);
});

router.get('/:id', (req, res) => {
  const student = students.find(
    item => String(item.id) === req.params.id
  );

  if (!student) {
    return res.status(404).json({
      error: 'Student not found'
    });
  }

  res.json(student);
});

module.exports = router;