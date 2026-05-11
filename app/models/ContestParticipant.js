const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const contestParticipantSchema = new Schema(
  {
    contest_id: {
      type: Schema.Types.ObjectId,
      ref: "contest",
      required: true,
    },
    user_id: { type: Schema.Types.ObjectId, ref: "user", required: true, index: true },
    match_id: { type: Number, required: true, index: true },
    team_name: { type: String, required: true },
    player_list: { type: Schema.Types.Mixed, default: [] },
    team1: { type: Schema.Types.Mixed },
    team2: { type: Schema.Types.Mixed },
    auto_prize_breakdowns: { type: Schema.Types.Mixed, required: true },
    isTeamEditable: { type: Boolean, default: true },
    points: { type: Number, default: 0 },
    rank: { type: Number, default: 0 },
    win_prize: { type: Number, default: 0 },
  },
  { timestamps: true }
);
// const contestParticipantModel = mongoose.model("contestParticipant", contestParticipantSchema);
// module.exports = contestParticipantModel.createIndexes();
contestParticipantSchema.index({ match_id: 1, user_id: 1 });
module.exports = mongoose.model("contestParticipant", contestParticipantSchema);
