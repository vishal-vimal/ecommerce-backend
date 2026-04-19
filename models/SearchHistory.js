const mongoose = require('mongoose');

  const searchHistorySchema = new mongoose.Schema(
    {
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: false,
        index: true,
      },
      query: {
        type: String,
        required: true,
        trim: true,
      },
      category: {
        type: String,
        trim: true,
        default: null,
      },
      minPrice: {
        type: Number,
        default: null,
      },
      maxPrice: {
        type: Number,
        default: null,
      },
      sortBy: {
        type: String,
        enum: ['relevance', 'price_asc', 'price_desc', 'newest', 'popular'],
        default: 'relevance',
      },
      resultsCount: {
        type: Number,
        default: 0,
      },
      ipAddress: {
        type: String,
        required: false,
      },
      userAgent: {
        type: String,
        required: false,
      },
    },
    {
      timestamps: true,
    }
  );

  searchHistorySchema.index({ createdAt: -1 });
  searchHistorySchema.index({ query: 'text' });
  searchHistorySchema.index({ user: 1, createdAt: -1 });

  searchHistorySchema.statics.getPopularSearches = async function (limit = 10, days = 7) {
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    return this.aggregate([
      {
        $match: {
          createdAt: { $gte: since },
        },
      },
      {
        $group: {
          _id: { $toLower: '$query' },
          count: { $sum: 1 },
          avgResults: { $avg: '$resultsCount' },
        },
      },
      {
        $sort: { count: -1 },
      },
      {
        $limit: limit,
      },
      {
        $project: {
          query: '$_id',
          count: 1,
          avgResults: { $round: ['$avgResults', 0] },
          _id: 0,
        },
      },
    ]);
  };

  searchHistorySchema.statics.getUserSearchHistory = async function (userId, limit = 20) {
    return this.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .select('query category minPrice maxPrice sortBy resultsCount createdAt')
      .lean();
  };

  module.exports = mongoose.model('SearchHistory', searchHistorySchema);
  