const { required } = require('joi');
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const settingSchema = new Schema({
  referral_bonus: {
    type: Number,
    default: 25
  },
  joinee_bonus: {
    type: Number,
    default: 25
  },
  signup_bonus: {
    type: Number,
    default: 0
  },
  description: {
    type: String,
    default: ''
  },
  isMatchList: {
    type: Boolean,
    default: false
  },
  isFantasyPoint: {
    type: Boolean,
    default: false
  },
  matchFormat: {
    type: String,
    default: 'T20'
  },
  matchType: {
    type: String,
    default: 'League'
  },
  seriesName: {
    type: String
  },
  seriesId: {
    type: Number,
    required: true,
    index: true
  },
});

module.exports = mongoose.model("setting", settingSchema);