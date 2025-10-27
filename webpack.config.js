const path = require("path");
const webpack = require("webpack");
const HTMLGeneratePlugin = require("./src/plugin/HTMLGeneratePlugin");

module.exports = {
  mode: "development",
  entry: [
    path.resolve(__dirname, "./src/client.js"),
    path.resolve(__dirname, "./src/index.js"),
  ],
  output: {
    path: path.resolve(__dirname, "dist"),
    filename: "bundle.js",
    publicPath: "/",
  },
  plugins: [new webpack.HotModuleReplacementPlugin(), new HTMLGeneratePlugin()],
};
