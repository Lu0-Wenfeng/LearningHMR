console.log("[HMR Client] starting...");

function getWSUrl() {
  const protocol = location.protocol === "https:" ? "wss:" : "ws:";
  return `${protocol}//${location.host}`;
}

const socket = new WebSocket(getWSUrl());

socket.addEventListener("open", () => {
  console.log("[HMR Client] WS connected.");
});

socket.addEventListener("message", async (event) => {
  const msg = JSON.parse(event.data);
  console.log("[HMR Client] received", msg);

  switch (msg.type) {
    case "invalid":
      console.log("[HMR Client] Increment update complete.");
      break;
    case "hash":
      console.log("[HMR Client] Fetched HMR Hash");
      window.__webpack_hot_hash__ = msg.hash;
      break;
    case "ok":
      console.log("[HMR Client] Hot module replacing...");
      tryApplyUpdates();
      break;
    default:
      console.log("[HMR Client] Unknown WebSocket message: ", msg.type);
  }
});

socket.addEventListener("close", () => {
  console.warn("[HMR Client] WebSocket disconnected, force reloading...");
});

function isUpdateAvailable() {
  return (
    window.__webpack_hot_hash__ &&
    window.__webpack_hot_hash__ !== __webpack_hash__
  );
}

function canApplyUpdates() {
  return module.hot && module.hot.status() === "idle";
}

function tryApplyUpdates() {
  if (!module.hot) {
    console.warn("[HMR Client] Hot Module Replacement is not enabled");
    return;
  }
  if (!isUpdateAvailable() || !canApplyUpdates()) return;
}

module.hot
  .check(true)
  .then((updateModules) => {
    console.log("[HMR Client] updated modules: ", updatedModules);
  })
  .catch((err) => {
    console.error("[HMR Client] update failed", err);
  });
