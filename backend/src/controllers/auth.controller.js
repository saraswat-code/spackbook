const { findUserByEmail, addUser } = require('../data/store');

function sanitize(user) {
  const { password, ...safe } = user;
  return safe;
}

function login(req, res) {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  let user = findUserByEmail(email);
  if (!user) {
    const parts = email.split('@')[0].split('.');
    user = addUser({
      email,
      password,
      firstName: parts[0].charAt(0).toUpperCase() + parts[0].slice(1),
      lastName: parts[1] ? parts[1].charAt(0).toUpperCase() + parts[1].slice(1) : '',
      phone: '',
      role: 'user',
    });
  }

  res.json({ user: sanitize(user), token: `demo-token-${user.id}` });
}

function signup(req, res) {
  const { email, password, firstName, lastName, phone } = req.body || {};
  if (!email || !password || !firstName) {
    return res.status(400).json({ error: 'email, password and firstName are required' });
  }
  if (findUserByEmail(email)) {
    return res.status(409).json({ error: 'A user with this email already exists' });
  }

  const user = addUser({
    email,
    password,
    firstName,
    lastName: lastName || '',
    phone: phone || '',
    role: 'user',
  });
  res.status(201).json({ user: sanitize(user), token: `demo-token-${user.id}` });
}

module.exports = { login, signup };
