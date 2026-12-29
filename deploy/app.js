/* eslint-disable @typescript-eslint/no-require-imports -- the host loads this file with require() */
// Startup file for cPanel's "Setup Node.js App". The store itself is in ./store,
// because cPanel does not allow a node_modules folder next to this file.
const path = require("node:path");

require("node:v8").setFlagsFromString("--max-old-space-size=400"); // stay well inside a 1 GB plan
process.env.NODE_ENV = "production";
process.env.HOSTNAME = "127.0.0.1";
process.chdir(path.join(__dirname, "store"));
require("./store/server.js");
