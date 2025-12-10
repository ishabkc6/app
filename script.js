import * as __requires_0 from 'express';
const __requires_0_default = __requires_0.default;
import * as __requires_1 from 'sqlite3';
const __requires_1_default = __requires_1.default;
import * as __requires_2 from 'bcryptjs';
const __requires_2_default = __requires_2.default;
import * as __requires_3 from 'jsonwebtoken';
const __requires_3_default = __requires_3.default;

const __requires_lookup = { 'express': __requires_0_default || __requires_0, 'sqlite3': __requires_1_default || __requires_1, 'bcryptjs': __requires_2_default || __requires_2, 'jsonwebtoken': __requires_3_default || __requires_3 };

window.require = window.require || ((id) => {
	if (id in __requires_lookup) return __requires_lookup[id];
	throw new Error(`Cannot require modules dynamically (${id})`);
});

const exports = {}; const module = { exports };

// app.js
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
app.use(express.json()); // for parsing JSON

// Initialize SQLite database
const db = new sqlite3.Database('./users.db', (err) => {
  if (err) {
    console.error('Error opening database', err);
  } else {
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL
    )`);
  }
});

// Sign Up Route
app.post('/signup', (req, res) => {
  const { username, email, password } = req.body;
  // Hash password
  bcrypt.hash(password, 10, (err, hashedPassword) => {
    if (err) return res.status(500).json({ message: 'Error hashing password' });
    // Insert user into database
    const query = `INSERT INTO users (username, email, password) VALUES (?, ?, ?)`;
    db.run(query, [username, email, hashedPassword], function (err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
          return res.status(400).json({ message: 'Email already exists' });
        }
        return res.status(500).json({ message: 'Database error' });
      }
      res.status(201).json({ message: 'User registered successfully' });
    });
  });
});

// Sign In Route
app.post('/signin', (req, res) => {
  const { email, password } = req.body;
  const query = `SELECT * FROM users WHERE email = ?`;
  db.get(query, [email], (err, user) => {
    if (err) return res.status(500).json({ message: 'Database error' });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });
    // Compare password
    bcrypt.compare(password, user.password, (err, isMatch) => {
      if (err) return res.status(500).json({ message: 'Error comparing passwords' });
      if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });
      // Generate JWT
      const token = jwt.sign({ userId: user.id }, 'your_jwt_secret', { expiresIn: '1h' });
      res.json({ token });
    });
  });
});

// Start server
app.listen(3000, () => {
  console.log('Server running on port 3000');
});

export default module.exports;