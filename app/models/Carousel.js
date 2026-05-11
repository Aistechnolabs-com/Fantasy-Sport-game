const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const carouselSchema = new Schema(
  {
    image : {
      type : String,
      required : true
    },
    sequence : {
      type : String,
      enum : ['','1','2','3'],
      default : ''
    },
    status: {
      type: String,
      enum: ["active","inactive"],
      default: "inactive"
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("carousel", carouselSchema);
