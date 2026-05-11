const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const picksParticipantSchema = new Schema(
  {
    picks_id: {
      type: Schema.Types.ObjectId,
      ref: "monkeyPicks",
      required: true,
    },
    type: {
      type: String,
      enum: ['public', 'private'],
      default: 'public',
      required: true,
    },
    user_id: { type: Schema.Types.ObjectId, ref: "user", required: true, index:true },
    name: { type: String, required: true },
    picks_list: { type: Schema.Types.Mixed, default: [] },
    auto_prize_breakdowns: { type: Schema.Types.Mixed, default: [] },
    wonCount: { type: Number, default: 0 },
    lostCount: { type: Number, default: 0 },
    points: { type: Number, default: 0 },
    rank: { type: Number, default: 0 },
    win_prize: { type: Number, default: 0 },
    seriesId: { type: Number, required: true, index:true },
  },
  { timestamps: true }
);
// const picksParticipantModel = mongoose.model("picksParticipant", picksParticipantSchema);
// module.exports = picksParticipantModel.createIndexes();
module.exports = mongoose.model("picksParticipant", picksParticipantSchema);
