// A static file server for the playground and the browser tests.
//
//   node scripts/html/serve.mjs          serve the package on port 4173
import { createReadStream } from "node:fs"
import { stat } from "node:fs/promises"
import { createServer } from "node:http"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { packageRoot } from "./model.mjs"

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".wasm": "application/wasm",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".map": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
}

export async function serve(port = 0, root = packageRoot) {
  const server = createServer(async (request, response) => {
    let pathname
    try {
      pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname)
    } catch {
      response.writeHead(400).end("Malformed URL")
      return
    }
    let file = path.resolve(root, `.${pathname}`)
    const relative = path.relative(root, file)
    if (relative === ".." || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) {
      response.writeHead(403).end()
      return
    }
    try {
      if ((await stat(file)).isDirectory()) file = path.join(file, "index.html")
      await stat(file)
    } catch {
      response.writeHead(404).end("Not found")
      return
    }
    response.writeHead(200, {
      "content-type": TYPES[path.extname(file)] ?? "application/octet-stream",
      "cache-control": "no-store",
    })
    createReadStream(file).pipe(response)
  })
  await new Promise((resolve) => server.listen(port, "127.0.0.1", resolve))
  return { server, url: `http://127.0.0.1:${server.address().port}` }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { url } = await serve(Number(process.env.PORT ?? 4173))
  console.log(`Serving the package at ${url}\nPlayground: ${url}/html/playground/`)
}
