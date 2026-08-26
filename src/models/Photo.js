const mongoose = require('mongoose');

const photoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 1000, default: '' },
    imageUrl: { type: String, required: true },
    cloudinaryPublicId: { type: String, required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true },
);

photoSchema.set('toJSON', {
  transform(_doc, ret) {
    delete ret.cloudinaryPublicId;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Photo', photoSchema);
