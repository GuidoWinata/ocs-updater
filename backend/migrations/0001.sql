CREATE TABLE classes (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);
CREATE TABLE students (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  class_id INTEGER NOT NULL REFERENCES classes(id)
);
CREATE TABLE subjects (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);
INSERT INTO classes (id, name) VALUES (1, 'Kelas A'), (2, 'Kelas B');
INSERT INTO subjects (id, name) VALUES (1, 'Literasi'), (2, 'Numerasi'), (3, 'Life Skills');
INSERT INTO students (id, name, class_id) VALUES
  (1, 'Budi Demo', 1), (2, 'Siti Demo', 1), (3, 'Andi Demo', 2);
