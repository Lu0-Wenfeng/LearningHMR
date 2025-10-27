function render() {
  // Clear existing content
  document.body.innerHTML = "";

  const dom = document.createElement("div");
  dom.innerHTML = "123123Hello, World! HMR is working! 🔥🔄";
  document.body.appendChild(dom);
}

// Initial render
render();

if (module.hot) {
  module.hot.accept(() => {
    console.log("[HMR] Accepting the updated module!");
    render();
  });
}
