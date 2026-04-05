const express = require('express');
const bodyParser = require('body-parser');

const app = express();
app.use(bodyParser.json());

const users = [];
const records = [];

const authorize = (roles) => (req, res, next) => {
  const role = req.headers.role;
  if (!roles.includes(role)) {
    return res.status(403).json({ message: "Forbidden" });
  }
  next();
};

// User APIs
app.post('/users', authorize(['ADMIN']), (req, res) => {
  const user = { id: Date.now(), ...req.body };
  users.push(user);
  res.json(user);
});

app.get('/users', authorize(['ADMIN']), (req, res) => {
  res.json(users);
});

// Records APIs
app.post('/records', authorize(['ADMIN']), (req, res) => {
  const record = { id: Date.now(), ...req.body };
  records.push(record);
  res.json(record);
});

app.get('/records', authorize(['ADMIN', 'ANALYST']), (req, res) => {
  res.json(records);
});

// Dashboard
app.get('/dashboard/summary', authorize(['ADMIN', 'ANALYST', 'VIEWER']), (req, res) => {
  const income = records.filter(r => r.type === 'INCOME').reduce((a, b) => a + b.amount, 0);
  const expense = records.filter(r => r.type === 'EXPENSE').reduce((a, b) => a + b.amount, 0);

  res.json({
    totalIncome: income,
    totalExpense: expense,
    netBalance: income - expense
  });
});

app.listen(3000, () => console.log("Server running on port 3000"));
