import { existsSync, readFileSync } from 'node:fs'
import { parseEnv } from 'node:util'
import { defineConfig, type Connect, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import type { VercelApiHandler, VercelRequest, VercelResponse } from '@vercel/node'
import checkout from './api/checkout.ts'
import contributions from './api/contributions.ts'

/** Gives a Vercel function the few request and response helpers this project uses. */
function serve(handler: VercelApiHandler): Connect.NextHandleFunction {
  return async (req, res) => {
    const chunks: Buffer[] = []
    for await (const chunk of req) chunks.push(chunk as Buffer)
    let body: unknown
    try {
      body = JSON.parse(Buffer.concat(chunks).toString())
    } catch {
      body = undefined
    }
    const query = Object.fromEntries(new URL(req.url ?? '/', 'http://localhost').searchParams)
    const response = Object.assign(res, {
      status(code: number) {
        res.statusCode = code
        return response
      },
      json(data: unknown) {
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify(data))
        return response
      },
    }) as unknown as VercelResponse
    await handler(Object.assign(req, { query, body }) as unknown as VercelRequest, response)
  }
}

/** Serves /api from `npm run dev`, with the keys in .env.local and without the Vercel CLI. */
function localApi(): Plugin {
  const mount = ({ middlewares }: { middlewares: Connect.Server }) => {
    if (existsSync('.env.local')) {
      for (const [key, value] of Object.entries(parseEnv(readFileSync('.env.local', 'utf8')))) {
        if (value) process.env[key] = value
      }
    }
    middlewares.use('/api/checkout', serve(checkout))
    middlewares.use('/api/contributions', serve(contributions))
  }
  return { name: 'local-api', configureServer: mount, configurePreviewServer: mount }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), localApi()],
})
