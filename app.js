const express = require('express')
const {open} = require('sqlite')
const sqlite3 = require('sqlite3')
const path = require('path')
let app = express()
app.use(express.json())
let db = null
const dbpath = path.join(__dirname, 'cricketMatchDetails.db')
const initialiseDBAndServer = async () => {
  try {
    db = await open({
      filename: dbpath,
      driver: sqlite3.Database,
    })
    app.listen(3000)
  } catch (e) {
    console.log(`DB Error:${e.message}`)
  }
}
initialiseDBAndServer()
convertObjPlayerDetails = getPlayerRes => {
  return {
    playerId: getPlayerRes.player_id,
    playerName: getPlayerRes.player_name,
  }
}
convertObjMatchDetails = getMatchesRes => {
  return {
    matchId: getMatchesRes.match_id,
    match: getMatchesRes.match,
    year: getMatchesRes.year,
  }
}
//api1
app.get('/players', async (request, response) => {
  const getPlayersQry = `SELECT * FROM player_details`
  const getPlayersRes = await db.all(getPlayersQry)
  response.send(getPlayersRes.map(eachEl => convertObjPlayerDetails(eachEl)))
})

//api2
app.get('/players/:playerId/', async (request, response) => {
  let {playerId} = request.params
  const getUniquePlayerQry = `SELECT * FROM player_details WHERE player_id=${playerId}`
  let getUniquePlayerRes = await db.get(getUniquePlayerQry)
  response.send(convertObjPlayerDetails(getUniquePlayerRes))
})
//api3
app.put('/players/:playerId/', async (request, response) => {
  let {playerName} = request.body
  let {playerId} = request.params
  const updatePlayerQry = `UPDATE player_details SET player_name='${playerName}' WHERE player_id=${playerId}`
  await db.run(updatePlayerQry)
  response.send('Player Details Updated')
})
//api4
app.get('/matches/:matchId/', async (request, response) => {
  let {matchId} = request.params
  const getMatchesQry = `SELECT * FROM match_details WHERE match_id=${matchId}`
  const getMatchesRes = await db.get(getMatchesQry)
  response.send(convertObjMatchDetails(getMatchesRes))
})
//api5
app.get('/players/:playerId/matches', async (request, response) => {
  let {playerId} = request.params
  const api5Qry = `SELECT * FROM match_details NATURAL JOIN player_match_score WHERE player_match_score.player_id=${playerId}`
  const api5Res = await db.all(api5Qry)
  response.send(api5Res.map(eachObj => convertObjMatchDetails(eachObj)))
})
//api6
app.get('/matches/:matchId/players', async (request, response) => {
  let {matchId} = request.params
  const api6Query = `SELECT * FROM player_details NATURAL JOIN player_match_score WHERE player_match_score.match_id=${matchId}`
  const api6Result = await db.all(api6Query)
  response.send(api6Result.map(eachObj => convertObjPlayerDetails(eachObj)))
})
//api7
app.get('/players/:playerId/playerScores', async (request, response) => {
  let {playerId} = request.params
  const api7Query = `SELECT
    player_details.player_id AS playerId,
    player_details.player_name AS playerName,
    SUM(player_match_score.score) AS totalScore,
    SUM(fours) AS totalFours,
    SUM(sixes) AS totalSixes FROM 
    player_details INNER JOIN player_match_score ON
    player_details.player_id = player_match_score.player_id
    WHERE player_details.player_id = ${playerId}; `
  const api7Result = await db.get(api7Query)
  response.send(api7Result)
})
module.exports = app
