'use strict'
// LiteSpeed/Passenger entry point. Loads the shared env file, then starts the current
// release. If no release has been deployed yet it serves a plain holding page instead
// of an error, so the public domain never shows a crash.
const fs = require('fs')
const path = require('path')
const http = require('http')

const base = path.resolve(__dirname, '..')
const envFile = path.join(base, 'shared', '.env')

if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)=(.*)$/)
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '')
  }
}

let release = null
try {
  release = fs.realpathSync(path.join(base, 'current'))
  if (!fs.existsSync(path.join(release, 'server.js'))) release = null
} catch {
  release = null
}

if (release) {
  process.chdir(release)
  import(path.join(release, 'server.js')).catch((err) => {
    console.error('Failed to start release', release, err)
    process.exit(1)
  })
} else {
  const page = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>MJCET ACM Student Chapter</title>
<style>body{font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;background:#0b1220;color:#e8eefc}
main{text-align:center;padding:2rem}h1{font-size:1.6rem;margin:0 0 .5rem}p{opacity:.75;margin:0}</style></head>
<body><main><h1>MJCET ACM Student Chapter</h1><p>Our new website is on its way. Please check back soon.</p></main></body></html>`
  http
    .createServer((req, res) => {
      res.writeHead(503, {
        'Content-Type': 'text/html; charset=utf-8',
        'Retry-After': '3600',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      })
      res.end(req.method === 'HEAD' ? undefined : page)
    })
    .listen(3000)
}
