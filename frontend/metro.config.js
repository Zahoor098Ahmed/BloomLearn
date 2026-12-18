// Learn more https://docs.expo.dev/guides/customizing-metro
const fs = require("fs");
const path = require("path");
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// the on-device face model (assets/models/mobilefacenet.tflite) ships as an asset
config.resolver.assetExts.push("tflite");

// Web dev server: the face files in public/ (face finder, face model and their
// runtimes, ~25 MB) are sent straight from disk and kept by the browser.
// The default server sends them slowly and with "no-store", so the camera
// screen waited for a fresh download (a minute or more) every time.
const PUBLIC = path.join(__dirname, "public");
const FACE_DIRS = ["/mediapipe/", "/tflite/", "/models/"];
const TYPES = { ".js": "text/javascript", ".mjs": "text/javascript", ".wasm": "application/wasm", ".tflite": "application/octet-stream" };

config.server = config.server || {};
const previous = config.server.enhanceMiddleware;
config.server.enhanceMiddleware = (middleware, server) => {
  const next = previous ? previous(middleware, server) : middleware;
  return (req, res, fallback) => {
    const url = decodeURIComponent((req.url || "").split("?")[0]);
    if (FACE_DIRS.some((d) => url.startsWith(d))) {
      const file = path.join(PUBLIC, path.normalize(url));
      if (file.startsWith(PUBLIC) && fs.existsSync(file) && fs.statSync(file).isFile()) {
        const stat = fs.statSync(file);
        res.writeHead(200, {
          "Content-Type": TYPES[path.extname(file)] || "application/octet-stream",
          "Content-Length": stat.size,
          "Cache-Control": "public, max-age=604800",
        });
        fs.createReadStream(file).pipe(res);
        return;
      }
    }
    return next(req, res, fallback);
  };
};

module.exports = config;
