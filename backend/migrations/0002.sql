CREATE TABLE attendance (
  id INTEGER PRIMARY KEY,
  student_id INTEGER NOT NULL REFERENCES students(id),
  date TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('present','absent')),
  UNIQUE(student_id, date)
);
CREATE TABLE learning_progress (
  id INTEGER PRIMARY KEY,
  student_id INTEGER NOT NULL REFERENCES students(id),
  subject_id INTEGER NOT NULL REFERENCES subjects(id),
  progress INTEGER NOT NULL CHECK (progress BETWEEN 0 AND 100),
  UNIQUE(student_id, subject_id)
);
