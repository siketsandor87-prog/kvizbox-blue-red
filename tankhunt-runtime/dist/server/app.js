var port = process.env.PORT || process.env.TANKHUNT_PORT || 3108;
var host = process.env.HOST || "127.0.0.1";
var express = require("express");
var app = express();
var server = require("http").createServer(app);
var path = require("path");
server.listen(port, host);
app.get("/", function (req, res) {
    res.sendFile(path.resolve(__dirname + "/../client/index.html"));
});
app.get("/editor", function (req, res) {
    res.sendFile(path.resolve(__dirname + "/../client/editor/index.html"));
});
app.use("/client", express.static(path.resolve(__dirname + "/../client")));
app.use("/shared", express.static(path.resolve(__dirname + "/../shared")));
console.log("Node js server is now successfully listening at port " + port);
var th = require("./scripts/TankHunt_SE");
var tankhunt = new th.TankHunt_SE(server);
