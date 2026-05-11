const express = require("express");
const app = express();
require("dotenv").config();
const { Server } = require("socket.io");
const { createServer } = require("http");
const cors = require("cors");
const path = require("path");
const mongoose = require("mongoose");
const nunjucks = require("nunjucks");
const cookieParser = require("cookie-parser");
const flash = require("connect-flash");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const cronJob = require('cron').CronJob;
const fs = require('fs');
const { loadFantasyPoints } = require('./app/controllers/user/fantasyPointsCache.js');

app.use(express.json({ limit: "10mb" }));
// app.use(express.raw({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

//view engine setup
app.use(express.static(path.join(__dirname, "public")));
// app.use('/uploads', express.static(path.join(__dirname, 'public/uploads/frontuser')));

const env = nunjucks.configure("app/views", {
  autoescape: true,
  express: app,
});

//Define nunjucks method
env.addFilter("includes", function (arr, str) {
  return arr.indexOf(str) !== -1;
});

app.set("view engine", "html");

//Cors Setup
const corsConfig = {
  origin: "*",
  methods: ["GET", "HEAD", "PUT", "PATCH", "POST", "DELETE"],
  allowedHeaders: [
    "Origin",
    "X-Requested-With",
    "Content-Type",
    "Accept",
    "X-Apple-ID-Email",
    "jwttoken",
    "Accept-encoding",
  ],
  // "credentials": true
};

app.use(cors(corsConfig));

const expiryDate = 30 * 24 * 60 * 60 * 1000; //(30 days)
app.set("trust proxy", 1);
app.use(cookieParser());

app.use(flash());

console.log("connecting database....");

const mongoDb = require("./config/database.js")(mongoose);

console.log("process.env.mongo.host -- ", process.env.mongo_host);

mongoDb
  .then(async function () {
    try {
      console.log("server setup start");
      await startServer();
    } catch (error) {
      console.log("Error caught while server setup code execution", error);
    }
  })
  .catch(async function (err) {
    console.error("database connection failed", err);
    let retryCount = 0;
    const maxRetries = 3; // Set a maximum number of retries
    while (retryCount < maxRetries) {
      try {
        console.log(
          `Retrying connection to MongoDB (attempt ${retryCount + 1})...`
        );
        await require("./config/database.js")(mongoose);
        await startServer();
        break; // Connection successful, exit the loop
      } catch (retryError) {
        console.error(
          `Retry attempt ${retryCount + 1} failed. Error:`,
          retryError.message
        );
        retryCount++;
      }
    }

    // If retries fail, exit the process
    if (retryCount === maxRetries) {
      console.error(
        "Failed to connect to MongoDB after retries. Exiting process."
      );
      process.exit(1);
    }
  });

async function startServer() {
  try {
    const mongoStore = new MongoStore({
      client: mongoose.connection.getClient(),
      stringify: false,
      // ttl: 14 * 24 * 60 * 60
    });

    app.use(
      session({
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        store: mongoStore,
        // cookie: {
        //   // secure: true,
        //   maxAge: expiryDate,
        // },
        cookie: {
          secure: process.env.connectionType === 'infoserver',
          httpOnly: true,
          sameSite: 'strict',
          maxAge: expiryDate,
        }
      })
    );

    console.log("Loading Models....");
    const model = require("./app/models/index.js")();
    await loadFantasyPoints(model);
    global.setting = await model.setting.findOne({});
    console.log("Loading Services....");
    const services = require("./app/services/index.js")(model);

    //Start: Server connection
    let httpServer;
    if (process.env.connectionType == 'infoserver') {
      let https_options = {
        key: fs.readFileSync('public/SSL/aistechnolabsinfo_private.key'),
        cert: fs.readFileSync('public/SSL/aistechnolabsinfo_ssl.pem')
      };
      httpServer = require('https').createServer(https_options, app);
    } else {
      httpServer = createServer(app);
    }
    const io = new Server(httpServer, {
      /* 'pingTimeout': process.env.socket_pingTimeout,
      'pingInterval': process.env.socket_pingTimeout, */
      'pingTimeout': 10000,
      'pingInterval': 5000,
      "cors": corsConfig,
      // "transports": ["websocket", "polling"]
    });
    console.log("Loading Controllers...");
    // Store connected players by their playerId (userId → socketId)
    // and a reverse map (socketId → userId) for O(1) disconnect lookups
    global.connectedPlayers = {};
    global.socketToPlayer = {};
    io.on("connection", async function (socket) {
      console.log("Someone Connected", socket.id);
      // When a player joins, register their playerId
      socket.on("registerPlayer", (playerId) => {
        console.log("registerPlayer called", playerId?.userId, socket.id);
        let oldSocketId = global.connectedPlayers[playerId?.userId?.toString()];
        console.log("oldSocketId", oldSocketId);
        if (oldSocketId) {
          if (oldSocketId !== socket.id) {
            console.log("oldSocketId is not the same as socketId", oldSocketId, socket.id);
            io.to(oldSocketId).emit('userLoggedOut', playerId?.userId);
          } else {
            console.log("registerPlayer called oldSocketId is the same as socketId", oldSocketId, socket.id);
          }
        }
        const userId = playerId?.userId?.toString();
        // Clean up old reverse-map entry if the socket changed
        const prevSocketId = global.connectedPlayers[userId];
        if (prevSocketId && prevSocketId !== socket.id) {
          delete global.socketToPlayer[prevSocketId];
        }
        global.connectedPlayers[userId] = socket.id;
        global.socketToPlayer[socket.id] = userId;
        console.log(`Player ${playerId?.userId} registered with socket ${socket.id}`);
      });

      // Handle disconnection — O(1) via reverse lookup map
      socket.on("disconnect", () => {
        console.log("User disconnected:", socket.id);
        const userId = global.socketToPlayer[socket.id];
        if (userId) {
          delete global.connectedPlayers[userId];
          delete global.socketToPlayer[socket.id];
        }
      });
    });
    const controllers = require("./app/controllers/index.js")(io, services, model);
    console.log("Loading Routes....");
    require("./routes/index.js")(app, model, controllers);
    require('./helper/cron.js')(cronJob, model, controllers);


    httpServer.listen(process.env.port || 5000, function () {
      console.log("(---------------------------------)");
      console.log("|         Server Started       |");
      console.log(`|   http://${process.env.host}:${process.env.port}   |`);
      console.log("(---------------------------------)");
    });
  } catch (error) {
    console.error("Error caught while server setup code execution", error);
  }
}



// If the connection throws an error
mongoose.connection.on("error", async function (err) {
  console.error("There was and error in database", err);
});

// When the connection is disconnected
mongoose.connection.on("disconnected", function () {
  console.log("Database Disconnected.");
});

// If the Node process ends, close the Mongoose connection
process.on("SIGINT", async function () {
  await mongoose.connection.close();
  console.log(
    "Mongoose default connection disconnected through app termination"
  );
  process.exit(0);
});
