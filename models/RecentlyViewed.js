const mongoose = require('mongoose');

const RecentlyViewedSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  viewedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('RecentlyViewed', RecentlyViewedSchema);