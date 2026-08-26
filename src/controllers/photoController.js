const mongoose = require('mongoose');
const Photo = require('../models/Photo');
const { uploadImage, deleteImage } = require('../util/cloudinary');

const ownerFields = 'username email role';
function validId(id) { return mongoose.isValidObjectId(id); }
function canManage(photo, user) { return user.role === 'admin' || photo.owner.toString() === user._id.toString(); }

async function listPhotos(_req, res, next) {
  try { res.json({ photos: await Photo.find().populate('owner', ownerFields).sort({ createdAt: -1 }) }); } catch (error) { next(error); }
}

async function listAllPhotos(req, res, next) { return listPhotos(req, res, next); }

async function createPhoto(req, res, next) {
  let uploaded;
  try {
    if (!req.file) return res.status(400).json({ message: 'An image file is required' });
    if (!req.body.title?.trim()) return res.status(400).json({ message: 'Title is required' });
    uploaded = await uploadImage(req.file.buffer);
    const photo = await Photo.create({
      title: req.body.title, description: req.body.description || '', imageUrl: uploaded.secure_url,
      cloudinaryPublicId: uploaded.public_id, owner: req.user._id,
    });
    await photo.populate('owner', ownerFields);
    res.status(201).json({ photo });
  } catch (error) {
    if (uploaded?.public_id) await deleteImage(uploaded.public_id).catch(() => {});
    next(error);
  }
}

async function updatePhoto(req, res, next) {
  let replacement;
  let replacementSaved = false;
  try {
    if (!validId(req.params.photoId)) return res.status(400).json({ message: 'Invalid photo ID' });
    const photo = await Photo.findById(req.params.photoId);
    if (!photo) return res.status(404).json({ message: 'Photo not found' });
    if (!canManage(photo, req.user)) return res.status(403).json({ message: 'You may only update your own photos' });
    if (req.body.title !== undefined) photo.title = req.body.title;
    if (req.body.description !== undefined) photo.description = req.body.description;
    if (req.file) {
      replacement = await uploadImage(req.file.buffer);
      const previousId = photo.cloudinaryPublicId;
      photo.imageUrl = replacement.secure_url;
      photo.cloudinaryPublicId = replacement.public_id;
      await photo.save();
      replacementSaved = true;
      await deleteImage(previousId).catch((error) => console.error('Old Cloudinary image cleanup failed:', error.message));
    } else {
      await photo.save();
    }
    await photo.populate('owner', ownerFields);
    res.json({ photo });
  } catch (error) {
    if (replacement?.public_id && !replacementSaved) await deleteImage(replacement.public_id).catch(() => {});
    next(error);
  }
}

async function deletePhoto(req, res, next) {
  try {
    if (!validId(req.params.photoId)) return res.status(400).json({ message: 'Invalid photo ID' });
    const photo = await Photo.findById(req.params.photoId);
    if (!photo) return res.status(404).json({ message: 'Photo not found' });
    if (!canManage(photo, req.user)) return res.status(403).json({ message: 'You may only delete your own photos' });
    await deleteImage(photo.cloudinaryPublicId);
    await photo.deleteOne();
    res.status(204).send();
  } catch (error) { next(error); }
}

module.exports = { listPhotos, listAllPhotos, createPhoto, updatePhoto, deletePhoto };
