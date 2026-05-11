const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const matchScoresSchema = new Schema({
  data: {
    type: mongoose.Schema.Types.Mixed
  }, // Stores any type of data
  matchStarted: {
    type: Boolean,
    default: false
  },
  isToss: {
    type: Boolean,
    default: false
  },
  isResult: {
    type: Boolean,
    default: false
  },
  playing_xi: {
    type: Boolean,
    default: false
  },
  isClose: {
    type: Boolean,
    default: false
  },
}, { timestamps: true });
// const matchScoresModel = mongoose.model("matchscores", matchScoresSchema);
// module.exports = matchScoresModel.createIndexes();
module.exports = mongoose.model("matchscores", matchScoresSchema);