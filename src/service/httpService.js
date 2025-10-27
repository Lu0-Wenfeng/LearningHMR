const path = require("path");
const express = require("express");
const webpack = require("webpack");
const webpackDevMiddleware = require("webpack-dev-middleware");
const WebSocket = require("ws");
const config = require("../../webpack.config.js");

const app = express();
const compiler = webpack([config]);

app.get("/", (req, res) => {
  const fs = compiler.compilers[0].outputFileSystem;
  const filePath = path.join(config.output.path, "index.html");
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.status(404).send("index.html not found");
      return;
    }
    res.set("content-type", "text/html");
    res.send(data);
  });
});

// Serve hot-update files
app.get(/.*\.hot-update\.json$/, (req, res) => {
  const fs = compiler.compilers[0].outputFileSystem;
  const filePath = path.join(config.output.path, req.url);
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.status(404).send("Hot update file not found");
      return;
    }
    res.set("content-type", "application/json");
    res.send(data);
  });
});

app.get(/.*\.hot-update\.js$/, (req, res) => {
  const fs = compiler.compilers[0].outputFileSystem;
  const filePath = path.join(config.output.path, req.url);
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.status(404).send("Hot update file not found");
      return;
    }
    res.set("content-type", "application/javascript");
    res.send(data);
  });
});

app.use(
  webpackDevMiddleware(compiler, {
    publicPath: config.output.publicPath,
    stats: false,
  })
);

const server = require("http").createServer(app);
const wss = new WebSocket.Server({ server });

wss.on("connection", (ws) => {
  console.log("[WS] Client connected");
});

function addHooks(singleCompiler) {
  singleCompiler.hooks.invalid.tap("server", (fileName) => {
    console.log("[webpac] Recompiling because: ", fileName || "changes...");
    broadcast({ type: "invalid", file: fileName });
  });

  singleCompiler.hooks.done.tap("server", (stats) => {
    console.log(`[webpack] Build done. Hash: ${stats.hash}`);

    const info = stats.toJson({
      all: false,
      assets: true,
      chunks: true,
      chunkModules: false,
      colors: true,
    });
    console.log("\nAssets:");
    info.assets.forEach((asset) => {
      console.log(`  ${asset.name} ${formatSize(asset.size)}`);
    });
    console.log("\nChunks:");
    info.chunks.forEach((chunk) => {
      console.log(
        `  chunk ${chunk.id} (${chunk.names.join(", ")}) - ${formatSize(
          chunk.size
        )}`
      );
    });
    console.log("\n---- Build Complete ----\n");

    broadcast({ type: "done", hash: stats.hash });
    broadcast({ type: "ok" });
  });
}

function formatSize(bytes) {
  if (bytes < 1024) return bytes + " bytes";
  const kb = bytes / 1024;
  if (kb < 1024) return kb.toFixed(2) + " KB";
  return (kb / 1024).toFixed(2) + " MB";
}

if (compiler.compilers) {
  compiler.compilers.forEach(addHooks);
} else {
  addHooks(compiler);
}

function broadcast(msgObj) {
  const msg = JSON.stringify(msgObj);
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(msg);
    }
  });
}

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`Dev server listening on http://localhost:${PORT}`);
});
