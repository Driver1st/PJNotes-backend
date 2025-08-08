const User = require('../models/User');
const jwt = require('jsonwebtoken');

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

exports.registerUser = async (req, res) => {
  const { username, password } = req.body;
  try {
    const userExists = await User.findOne({ username });
    if (userExists) return res.status(400).json({ message: 'Пользователь уже существует' });

    const user = await User.create({ username, password });
    const token = generateToken(user._id);

    res.cookie('token', token, { httpOnly: true }).status(201).json({ username: user.username });
  } catch (err) {
    res.status(500).json({ message: 'Ошибка регистрации' });
  }
};

exports.loginUser = async (req, res) => {
  const { username, password } = req.body;
  try {
    const user = await User.findOne({ username });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Неверные данные' });
    }

    const token = generateToken(user._id);
    res.cookie('token', token, { httpOnly: true }).json({ username: user.username });
  } catch (err) {
    res.status(500).json({ message: 'Ошибка входа' });
  }
};

exports.logoutUser = (req, res) => {
  res.clearCookie('token').json({ message: 'Выход выполнен' });
};
