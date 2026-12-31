const http = require("http");
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "frontend", "dist");
const port = Number(process.env.PORT || 3000);

const mimeTypes = {
  ".css": "text/css",
  ".html": "text/html",
  ".ico": "image/x-icon",
  ".js": "text/javascript",
  ".json": "application/json",
  ".svg": "image/svg+xml",
};

http.createServer((request, response) => {
  const requestPath = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
  const filePath = path.resolve(root, `.${requestPath}`);
  const relativePath = path.relative(root, filePath);

  const resolvedPath =
    relativePath && !relativePath.startsWith("..") && !path.isAbsolute(relativePath)
      ? filePath
      : path.join(root, "index.html");

  fs.readFile(resolvedPath, (error, content) => {
    if (error) {
      fs.readFile(path.join(root, "index.html"), (indexError, indexContent) => {
        if (indexError) {
          response.writeHead(500, { "Content-Type": "text/plain" });
          response.end("Build output not found");
          return;
        }

        response.writeHead(200, { "Content-Type": "text/html" });
        response.end(indexContent);
      });
      return;
    }

    response.writeHead(200, {
      "Content-Type": mimeTypes[path.extname(resolvedPath)] || "application/octet-stream",
    });
    response.end(content);
  });
}).listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
