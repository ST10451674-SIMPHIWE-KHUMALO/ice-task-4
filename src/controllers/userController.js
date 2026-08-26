const mongoose = require('mongoose');
const User = require('../models/User');
const Photo = require('../models/Photo');
const { deleteImage } = require('../util/cloudinary');

function validId(id) { return mongoose.isValidObjectId(id); }

async function getMe(req, res) { res.json({ user: req.user }); }

async function updateMe(req, res, next) {
  try {
    const updates = {};
    if (req.body.username !== undefined) updates.username = req.body.username;
    if (req.body.email !== undefined) updates.email = String(req.body.email).toLowerCase().trim();
    if (!Object.keys(updates).length) return res.status(400).json({ message: 'Provide username or email to update' });
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
    res.json({ user });
  } catch (error) { next(error); }
}

async function listUsers(_req, res, next) {
  try { res.json({ users: await User.find().sort({ createdAt: -1 }) }); } catch (error) { next(error); }
}

async function setRole(req, res, next, role) {
  try {
    if (!validId(req.params.userId)) return res.status(400).json({ message: 'Invalid user ID' });
    if (req.user._id.equals(req.params.userId) && role === 'user') return res.status(400).json({ message: 'Administrators cannot demote their own account' });
    const user = await User.findByIdAndUpdate(req.params.userId, { role }, { new: true, runValidators: true });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (error) { next(error); }
}

async function deleteUser(req, res, next) {
  try {
    if (!validId(req.params.userId)) return res.status(400).json({ message: 'Invalid user ID' });
    if (req.user._id.equals(req.params.userId)) return res.status(400).json({ message: 'Administrators cannot delete their own account' });
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    const photos = await Photo.find({ owner: user._id });
    const results = await Promise.allSettled(photos.map((photo) => deleteImage(photo.cloudinaryPublicId)));
    if (results.some((result) => result.status === 'rejected')) return res.status(502).json({ message: 'Could not remove all of the user\'s Cloudinary images; account was not deleted' });
    await Photo.deleteMany({ owner: user._id });
    await user.deleteOne();
    res.status(204).send();
  } catch (error) { next(error); }
}

module.exports = {
  getMe, updateMe, listUsers, deleteUser,
  promote: (req, res, next) => setRole(req, res, next, 'admin'),
  demote: (req, res, next) => setRole(req, res, next, 'user'),
};
