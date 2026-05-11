const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const userPicksSchema = new Schema(
  {
    user_id: { type: Schema.Types.ObjectId, ref: "user", required: true, index: true },
    picks_list: { type: Schema.Types.Mixed, default: [] },
    points: { type: Number, default: 0 },
    seriesId: { type: Number, required: true, index: true },
  },
  { timestamps: true }
);
// const userPicksModel = mongoose.model("userPicks", userPicksSchema);
// module.exports = userPicksModel.createIndexes();
module.exports = mongoose.model("userPicks", userPicksSchema);
