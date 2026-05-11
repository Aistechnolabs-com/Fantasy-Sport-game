const mongoose = require('mongoose');

main();

async function insertDumyContestParticipants() {
  try {
    const contestIds = [];
    for (let i = 0; i < 6; i++) {
      contestIds.push(new mongoose.Types.ObjectId())
    }

    const matchData = await mongoose.models.genericFantasyPoints.findOne({ "data.context.match_key": "a-rz--cricket--dQ1772569460285276216" }).select("data.players");
    const players = Object.keys(matchData.data.players);
    const participants = [];
    for (let index = 0; index < 10500; index++) {
      const alreadyadded = [];
      function getRandom(list, notlist = []) {
        const index = Math.floor(Math.random() * list.length)
        if (notlist.includes(index)) {
          return getRandom(list, notlist)
        } else {
          return index
        }
      }
      //set players
      const player_list = [];
      const constest_id = contestIds[Math.floor(Math.random() * contestIds.length)];
      for (let i = 0; i < 6; i++) {
        const playerIndex = getRandom(players, alreadyadded);
        player_list.push({
          "player_id": matchData.data.players[players[playerIndex]].key,
          "player_name": matchData.data.players[players[playerIndex]].name,
          "player_image": "IMG-1712013867732.jpeg",
          "credits": 1,
          "isCaptain": false,
          "isViceCaptain": false,
          "role": matchData.data.players[players[playerIndex]].seasonal_role,
          "team_code": matchData.data.players[players[playerIndex]].team_key.toUpperCase(),
          "tournament_key": "a-rz--cricket--bcci--iplt20--2024-XC10",
          "match_key": "a-rz--cricket--dQ1772569460285276216",
          "points": 0,
          "contest_id": constest_id
        })
      }

      player_list[0].isCaptain = true;
      player_list[1].isViceCaptain = true;

      participants.push({
        contest_id: constest_id,
        user_id: new mongoose.Types.ObjectId(),
        match_id: "a-rz--cricket--dQ1772569460285276216",
        team_name: "MYRANDOM:team",
        points: 0,
        rank: 0,
        win_prize: 0,
        player_list: player_list
      })

    }

    //generate random teams
    const data = await mongoose.models.contestParticipant.insertMany(participants);
    console.log("after inserting", data.length);
    return contestIds;
  } catch (error) {
    console.log("error in insertDumyContestParticipants", error);
  }
}

async function testRakingAndPointUpdates(contests) {
  try {
    let iteration = 1;
    console.log("called testRakingAndPointUpdates", contests);
    const { handleFantasyMatchPoints } = require('./app/utils/handleWebHookData.js');
    //get all the id for given match key
    let ids = await mongoose.models.genericFantasyPoints.find({ "data.context.match_key": "a-rz--cricket--dQ1772569460285276216" }).select("_id").lean();
    ids = ids.map(doc => doc._id);
    const testMatch = setInterval(async () => {
      console.log("current iteration", iteration);
      if (ids.length) {
        let id = ids.pop()
        const doc = await mongoose.models.genericFantasyPoints.findOne({ _id: id });
        handleFantasyMatchPoints(doc.data, contests, iteration).then(data => console.log("result", data)).catch(err => console.log("error", err))
        console.log("remaining iterations", ids.length);
        iteration++
      } else {
        iteration++
        clearInterval(testMatch)
      }
    }, 5000);

  } catch (error) {
    console.error("Error in testRakingAndPointUpdates"), error;
  }
}


async function main(){

  console.log("Testing Started......");

  const contests = await insertDumyContestParticipants();

  testRakingAndPointUpdates(contests)

  
  const { Schema } = mongoose;

  const blogSchema = new Schema({
    data: Schema.Types.Mixed,
    hidden: {
      type: Boolean,
      default: false
    },
  });

  const Blog = mongoose.model('Blog', blogSchema);

  Blog.findOneAndUpdate({
    "data.key": "pappu"
  }, {
    $set: {
      data: {
        key: "pappu",
        value: "comu"
      },
      hidden: true
    }
  }, { new: true, upsert: true }).then(data => {
    console.log("1", data);
    Blog.findOneAndUpdate({
      "data.key": "pappu"
    }, {
      $set: {
        data: {
          key: "pappu",
          value: "comu"
        },
      }
    }, { new: true, upsert: true }).then(data => {
      console.log("2", data);
      Blog.findOneAndDelete({
        "data.key": "pappu"
      }).then(data => {
        console.log("3", data);
        Blog.findOneAndUpdate({
          "data.key": "pappu"
        }, {
          $set: {
            data: {
              key: "pappu",
              value: "comu"
            },
          }
        }, { new: true, upsert: true }).then(data => {
          console.log("4", data);
        })
      })
    })
  })
}