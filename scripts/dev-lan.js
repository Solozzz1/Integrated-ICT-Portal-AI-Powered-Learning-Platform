#!/usr/bin/env node
// Start Next.js bound to LAN host/port from environment variables
// Usage: set HOST and PORT in .env (or environment), then run: pnpm dev:lan

const { spawn } = require('child_process')

const host = process.env.HOST || '0.0.0.0'
const port = process.env.PORT || '3000'

console.log(`Starting Next.js on host ${host} and port ${port} ...`)
const child = spawn('next', ['dev', '-H', host, '-p', port], {
    stdio: 'inherit',
    shell: true,
})

child.on('exit', (code) => {
    process.exit(code || 0)
})


