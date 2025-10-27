class HTMLGeneratePlugin {
  apply(compiler) {
    compiler.hooks.emit.tapAsync(
      "HTMLGeneratePlugin",
      (compilation, callback) => {
        const jsFiles = Object.keys(compilation.assets).filter((f) =>
          f.endsWith(".js")
        );
        const cssFiles = Object.keys(compilation.assets).filter((f) =>
          f.endsWith(".css")
        );
        const htmlContent = `<!DOCTYPE html>
				<html>
			  	<head>
					  <meta charset="UTF-8" />
						<title>My Dev Server</title>
						${cssFiles.map((file) => `<link rel="stylesheet" href="${file}">`).join("\n")}
					</head>
					<body>
						<div id="root">
							${jsFiles.map((file) => `<script src="${file}"></script>`).join("\n")}
						</div>
					</body>
				</html>`;
        compilation.assets["index.html"] = {
          source: () => htmlContent,
          size: () => htmlContent.length,
        };
        callback();
      }
    );
  }
}

module.exports = HTMLGeneratePlugin;
