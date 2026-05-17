const User = require('../models/User');
const { AppError } = require('../middleware/errorHandler');

exports.getAllUsers = async (req, res) => {
  const { page = 1, limit = 20, keyword } = req.query;
  const query = {};
  if (keyword) query.$or = [{ name: new RegExp(keyword, 'i') }, { email: new RegExp(keyword, 'i') }];
  const skip = (Number(page) - 1) * Number(limit);
  const total = await User.countDocuments(query);
  const users = await User.find(query).sort('-createdAt').skip(skip).limit(Number(limit));
  res.json({ success: true, users, pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) } });
};

exports.getUserById = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('User not found', 404);
  res.json({ success: true, user });
};

exports.updateUser = async (req, res) => {
  const { name, email, role, status } = req.body;
  const user = await User.findByIdAndUpdate(req.params.id, { name, email, role, status }, { new: true, runValidators: true });
  if (!user) throw new AppError('User not found', 404);
  res.json({ success: true, user });
};

exports.deleteUser = async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) throw new AppError('User not found', 404);
  res.json({ success: true, message: 'User deleted' });
};

exports.toggleUserStatus = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('User not found', 404);
  user.status = user.status === 'active' ? 'blocked' : 'active';
  await user.save();
  res.json({ success: true, user });
};
