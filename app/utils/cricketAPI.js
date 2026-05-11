const roanuzProjectKey = process.env.roanuzProjectKey
const roanuzApiKey = process.env.roanuzApiKey
const cricbuzzProjectKey = process.env.cricbuzzProjectKey
const sportMonksApiKey = process.env.sportMonksApiKey
const models = require('../models/index.js')()
const axios = require("axios");
const matchData = {
  matches: []
}

const methods = {}

methods.getRoanuzAuthToken = async function () {
  try {
    const authToken = await models.roanuzAuthTokens.findOne({ projectKey: roanuzProjectKey })
    if (authToken && authToken.expires > new Date()) {
      return authToken?.token
    } else {
      const response = await axios.post(
        `https://api.sports.roanuz.com/v5/core/${roanuzProjectKey}/auth/`,
        {
          api_key: `${roanuzApiKey}`
        }
      )
      if (response.data.data) {
        const token = response.data.data?.token
        const expires = response.data.data?.expires
        await models.roanuzAuthTokens.findOneAndUpdate({ projectKey: roanuzProjectKey }, { token: token, expires: new Date(expires * 1000) }, { upsert: true })
      }
      return response.data.data?.token
    }
    // return authToken
  } catch (error) {
    console.error('Error while getRoanuzAuthToken ', error.message)
    throw new Error(error.message);
  }
}

methods.getFeaturedMatches = async function (status) {
  try {
    const featuredMatches = await axios({
      method: "GET",
      url: `https://cricbuzz-cricket.p.rapidapi.com/matches/v1/${status}`,
      headers: {
        'X-RapidAPI-Key': `${cricbuzzProjectKey}`,
        'X-RapidAPI-Host': 'cricbuzz-cricket.p.rapidapi.com'
      }
    })
    return featuredMatches?.data?.typeMatches;
  } catch (error) {
    console.error("error while getFeaturedMatches", error.message);
    return null
  }
}

methods.getSingleMatch = async function (key) {
  try {
    // let response = await axios({
    //   method: "GET",
    //   url: `https://api.sports.roanuz.com/v5/cricket/${roanuzProjectKey}/match/${key}/`,
    //   headers: {
    //     'rs-token': await methods.getRoanuzAuthToken()
    //   }
    // })

    let response = await axios({
      method: "GET",
      url: `https://cricbuzz-cricket.p.rapidapi.com/mcenter/v1/${key}`,
      headers: {
        'X-RapidAPI-Key': `${cricbuzzProjectKey}`,
        'X-RapidAPI-Host': 'cricbuzz-cricket.p.rapidapi.com'
      }
    })
    return response?.data?.matchInfo;
  } catch (error) {
    console.error("error while getSingleMatch", error.message);
    return null
  }
}

methods.getSingleMatchWithDetails = async function (key) {
  try {
    let response = await axios({
      method: "GET",
      url: `https://cricbuzz-cricket.p.rapidapi.com/mcenter/v1/${key}`,
      headers: {
        'X-RapidAPI-Key': `${cricbuzzProjectKey}`,
        'X-RapidAPI-Host': 'cricbuzz-cricket.p.rapidapi.com'
      }
    })
    return response?.data;
  } catch (error) {
    console.error("error while getSingleMatchWithDetails", error.message);
    return null
  }
}

methods.getMatchScoreCard = async function (matchId) {
  try {
    let response = await axios({
      method: "GET",
      url: `https://cricbuzz-cricket.p.rapidapi.com/mcenter/v1/${matchId}/hscard`,
      headers: {
        'X-RapidAPI-Key': `${cricbuzzProjectKey}`,
        'X-RapidAPI-Host': 'cricbuzz-cricket.p.rapidapi.com'
      }
    })
    return response?.data;
  } catch (error) {
    console.error("error while getMatchScoreCard", error.message);
    return null
  }
}

methods.updateTournamentsInDatabase = async function (association_key = 'c__board__icc__c2ab7ee61') {
  try {
    console.log("updateMatchesInDatabase API called ::", association_key);
    const featuredTournaments = await axios({
      method: "GET",
      url: `https://api.sports.roanuz.com/v5/cricket/${roanuzProjectKey}/association/${association_key}/featured-tournaments/`,
      headers: {
        'rs-token': await methods.getRoanuzAuthToken()
      }
    })
    console.log("featuredTournaments API response ::", featuredTournaments?.data?.data?.tournaments.length);
    if (featuredTournaments?.data?.data?.tournaments.length) {
      const tournaments = []
      for (const tournament of featuredTournaments?.data?.data?.tournaments) {
        //Construct BulkWrite Query
        tournaments.push({
          "updateOne": {
            "filter": { tournament_key: tournament.key },
            "update": {
              "$set": {
                name: tournament.name,
                short_name: tournament.short_name,
                association_key: tournament.association_key,
                start_date: (tournament.start_date * 1000),
                formats: tournament.formats,
                point_system: tournament.point_system,
                competition: tournament.competition,
                is_date_confirmed: tournament.is_date_confirmed,
                last_scheduled_match_date: (tournament.last_scheduled_match_date * 1000),
              }
            },
            "upsert": true
          }
        })
      }

      if (tournaments.length) {
        let result = await models.tournament.bulkWrite(tournaments);
        console.log(result);
        console.log(`${result.modifiedCount} documents modified.`);
        console.log(`${result.upsertedCount} documents upserted.`);
      }
    }
    return true;
  } catch (error) {
    console.lerrorog("error while updateTournamentsInDatabase", error);
    return null
  }
}

methods.getBettingPlayerStats = async function (playerId) {
  try {
    // let response = await axios({
    //   method: 'GET',
    //   url: `https://api.sports.roanuz.com/v5/cricket/${roanuzProjectKey}/association/${association_key}/player/${player_key}/stats/`,
    //   qs: {
    //     competition: competition
    //   },
    //   headers: {
    //     'rs-token': await methods.getRoanuzAuthToken()
    //   }
    // })
    let response = await axios({
      method: 'GET',
      url: `https://cricbuzz-cricket.p.rapidapi.com/stats/v1/player/${playerId}/batting`,
      headers: {
        'X-RapidAPI-Key': `${cricbuzzProjectKey}`,
        'X-RapidAPI-Host': 'cricbuzz-cricket.p.rapidapi.com'
      }
    })
    // console.log("batting response",response?.data);
    return response?.data;
  } catch (error) {
    console.error("error while getBettingPlayerStats", error.message);
    return null
  }
}

methods.getBowlingPlayerStats = async function (playerId) {
  try {
    let response = await axios({
      method: 'GET',
      url: `https://cricbuzz-cricket.p.rapidapi.com/stats/v1/player/${playerId}/bowling`,
      headers: {
        'X-RapidAPI-Key': `${cricbuzzProjectKey}`,
        'X-RapidAPI-Host': 'cricbuzz-cricket.p.rapidapi.com'
      }
    })
    // console.log("bowling response",response?.data);
    return response?.data;
  } catch (error) {
    console.error("error while getBowlingPlayerStats", error.message);
    return null
  }
}

methods.getPlayerInfo = async function (playerId) {
  try {
    let response = await axios({
      method: 'GET',
      url: `https://cricbuzz-cricket.p.rapidapi.com/stats/v1/player/${playerId}`,
      headers: {
        'X-RapidAPI-Key': `${cricbuzzProjectKey}`,
        'X-RapidAPI-Host': 'cricbuzz-cricket.p.rapidapi.com'
      }
    })
    // console.log("player information response",response?.data);
    return response?.data;
  } catch (error) {
    console.error("error while getPlayerInfo", error.message);
    return null
  }
}

methods.registerWebHook = async function (match_key) {
  try {
    const token = await methods.getRoanuzAuthToken()
    console.log("Register webhook api called", match_key, token, roanuzProjectKey);
    const response = await axios({
      method: 'POST',
      url: `https://api.sports.roanuz.com/v5/cricket/${roanuzProjectKey}/match/${match_key}/subscribe/`,
      headers: {
        'rs-token': `${token}`,
        'Content-Type': 'application/json'
      },
      data: JSON.stringify({
        method: "web_hook"
      })
    })

    return response;

  } catch (error) {
    console.error('Error while registerWebHook ', error?.response?.data);
    if (error?.response?.data?.error?.msg) {
      throw new Error(error?.response?.data?.error?.msg);
    } else {
      throw new Error(error.message);
    }
  }
}

methods.registerFantasyWebHook = async function (match_key) {
  try {
    const token = await methods.getRoanuzAuthToken()
    console.log("Register Fantasy Points webhook api called", match_key, token, roanuzProjectKey);
    const response = await axios({
      method: 'POST',
      url: `https://api.sports.roanuz.com/v5/cricket/${roanuzProjectKey}/fantasy-match-points/${match_key}/subscribe/`,
      headers: {
        'rs-token': `${token}`,
        'Content-Type': 'application/json'
      },
      data: JSON.stringify({
        method: "web_hook"
      })
    })

    return response;

  } catch (error) {
    console.error('Error while Fantasy Points registerFantasyWebHook ', error?.response?.data);
    if (error?.response?.data?.error?.msg) {
      throw new Error(error?.response?.data?.error?.msg);
    } else {
      throw new Error(error.message);
    }
  }
}

methods.getFantasyMatchCredits = async function (key) {
  try {
    let response = await axios({
      method: "GET",
      url: `https://api.sports.roanuz.com/v5/cricket/${roanuzProjectKey}/fantasy-match-credits/${key}/`,
      headers: {
        'rs-token': await methods.getRoanuzAuthToken()
      }
    })
    return response?.data?.data;
  } catch (error) {
    console.error("error while getFantasyMatchCredits", error.message);
    return null
  }
}

methods.getMatchesList = async function (status) {
  try {
    const featuredMatches = await axios({
      method: "GET",
      url: `https://cricbuzz-cricket.p.rapidapi.com/matches/v1/${status}`,
      headers: {
        'X-RapidAPI-Key': `${cricbuzzProjectKey}`,
        'X-RapidAPI-Host': 'cricbuzz-cricket.p.rapidapi.com'
      }
    })
    return featuredMatches?.data;

  } catch (error) {
    console.error("error while getMatchesList", error.message);
    return null
  }
}

methods.getLeanbackMatches = async function (key) {
  try {
    let response = await axios({
      method: "GET",
      url: `https://cricbuzz-cricket.p.rapidapi.com/mcenter/v1/${key}/overs`,
      headers: {
        'X-RapidAPI-Key': `${cricbuzzProjectKey}`,
        'X-RapidAPI-Host': 'cricbuzz-cricket.p.rapidapi.com'
      }
    })
    // console.log("response***********",response?.data?.matchInfo);
    return response?.data;
  } catch (error) {
    console.error("error while getLeanbackMatches", error.message);
    return null
  }
}

methods.getMatchesCommentaries = async function (key) {
  try {
    let response = await axios({
      method: "GET",
      url: `https://cricbuzz-cricket.p.rapidapi.com/mcenter/v1/${key}/comm`,
      headers: {
        'X-RapidAPI-Key': `${cricbuzzProjectKey}`,
        'X-RapidAPI-Host': 'cricbuzz-cricket.p.rapidapi.com'
      }
    })
    return response?.data;
  } catch (error) {
    console.error("error while getMatchesCommentaries", error.message);
    return null
  }
}

methods.getMatchesOvers = async function (key) {
  try {
    let response = await axios({
      method: "GET",
      url: `https://cricbuzz-cricket.p.rapidapi.com/mcenter/v1/${key}/overs`,
      headers: {
        'X-RapidAPI-Key': `${cricbuzzProjectKey}`,
        'X-RapidAPI-Host': 'cricbuzz-cricket.p.rapidapi.com'
      }
    })
    return response?.data;
  } catch (error) {
    console.error("error while getMatchesOvers", error.message);
    return null
  }
}

methods.getTeamByMatchId = async function (matchId, teamId) {
  try {
    let response = await axios({
      method: "GET",
      url: `https://cricbuzz-cricket.p.rapidapi.com/mcenter/v1/${matchId}/team/${teamId}`,
      headers: {
        'X-RapidAPI-Key': `${cricbuzzProjectKey}`,
        'X-RapidAPI-Host': 'cricbuzz-cricket.p.rapidapi.com'
      }
    })
    // console.log("response***********",response?.data?.matchInfo);
    return response?.data || null;
  } catch (error) {
    console.error("error while getTeamByMatchId", error.message);
    return null
  }
}

methods.getAllFixtures = async function (date) {
  try {
    let response = await axios({
      method: "GET",
      url: `https://cricket.sportmonks.com/api/v2.0/fixtures/filter[starts_between]/${date}`,
      headers: {
        'api_token': `${sportMonksApiKey}`,
      }
    })
    // console.log("response***********",response?.data?.matchInfo);
    return response?.data;
  } catch (error) {
    console.error("error while getAllFixtures", error.message);
    return null
  }
}

methods.getTeamByID = async function (TEAM_ID) {
  try {
    let response = await axios({
      method: "GET",
      url: `https://cricket.sportmonks.com/api/v2.0/teams/${TEAM_ID}`,
      headers: {
        'api_token': `${sportMonksApiKey}`,
      }
    })
    // console.log("response***********",response?.data?.matchInfo);
    return response?.data;
  } catch (error) {
    console.error("error while getTeamByID", error.message);
    return null
  }
}

methods.fixturewithLineup = async function (FIXTURE_ID) {
  try {
    let response = await axios({
      method: "GET",
      url: `https://cricket.sportmonks.com/api/v2.0/fixtures/${FIXTURE_ID}?include=lineup`,
      headers: {
        'api_token': `${sportMonksApiKey}`,
      }
    })
    // console.log("response***********",response?.data?.matchInfo);
    return response?.data;
  } catch (error) {
    console.error("error while fixturewithLineup", error.message);
    return null
  }
}

methods.verifyIdentity = async function (userData) {
  const reference = `verify_${Date.now()}`;
  try {
    console.log("verifyIdentity called, reference:", reference);
    const response = await axios.post(
      process.env.VERATAD_API_URL,
      {
        user: process.env.VERATAD_USERNAME,
        pass: process.env.VERATAD_PASSWORD,
        service: "AgeMatch5.0",
        reference,
        // rules: "AgeMatch5_0_RuleSet_ADDR_YOB",
        rules: "AgeMatch5_0_RuleSet_YOB",
        target: {
          fn: userData?.firstName || "",
          ln: userData?.lastName || "",
          addr: userData?.address || "",
          city: userData?.city || "",
          state: userData?.state || "",
          zip: userData?.zip || "",
          dob: userData?.dob || "",
          phone: userData?.contact_no || "",
          email: userData?.email || "",
          age: "18+",
          ssn: userData?.ssn || "",
          test_key: ''
          // ...(process.env.VERATAD_TEST_KEY && { test_key: process.env.VERATAD_TEST_KEY }),
        }
      },
      {
        headers: { "Content-Type": "application/json" },
        timeout: 10000,
      }
    );

    const data = response.data;

    if (!data?.result) {
      throw new Error(`Unexpected Veratad response format, ref: ${reference}`);
    }

    console.log("Veratad result:", { action: data.result.action, detail: data.result.detail, reference });
    return data;

  } catch (error) {
    console.error("Veratad API error:", {
      reference,
      status: error.response?.status,
      message: error.response?.data?.message || error.message,
    });
    throw error;
  }
}


module.exports = { ...methods }