import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { parseLessonWithGemini } from './api/parse-lesson.js'

function viettelTtsDevMiddleware(token) {
  return {
    name: 'viettel-tts-dev-proxy',
    configureServer(server) {
      server.middlewares.use('/api/tts', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405
          return res.end('Method not allowed')
        }
        if (!token) {
          res.statusCode = 500
          return res.end('Missing VIETTEL_TTS_TOKEN in .env.local')
        }

        let raw = ''
        req.on('data', (chunk) => { raw += chunk })
        req.on('end', async () => {
          try {
            const { text, voice = 'hn-quynhanh', speed = 0.9 } = JSON.parse(raw || '{}')
            const safeSpeed = Math.min(1.2, Math.max(0.8, Number(speed) || 0.9))

const upstream = await fetch('https://viettelai.vn/tts/speech_synthesis', {              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                text,
                voice,
                speed: safeSpeed,
                tts_return_option: 3,
                token,
                without_filter: false,
              }),
            })

            if (!upstream.ok) {
              res.statusCode = upstream.status
              return res.end(await upstream.text())
            }

            const buf = Buffer.from(await upstream.arrayBuffer())
            res.setHeader('Content-Type', 'audio/mpeg')
            res.end(buf)
          } catch (err) {
            res.statusCode = 500
            res.end(err.message)
          }
        })
      })
    },
  }
}

function parseLessonDevMiddleware(geminiApiKey) {
  return {
    name: 'gemini-parse-lesson-dev-proxy',
    configureServer(server) {
      server.middlewares.use('/api/parse-lesson', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405
          return res.end('Method not allowed')
        }

        let raw = ''
        req.on('data', (chunk) => { raw += chunk })
        req.on('end', async () => {
          try {
            const { rawText, subject = 'vietnamese' } = JSON.parse(raw || '{}')
            const lesson = await parseLessonWithGemini({
              rawText,
              subject,
              apiKey: geminiApiKey,
            })
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ lesson }))
          } catch (err) {
            res.statusCode = 500
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ error: err.message }))
          }
        })
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [
      react(),
      tailwindcss(),
      viettelTtsDevMiddleware(env.VIETTEL_TTS_TOKEN),
      parseLessonDevMiddleware(env.GEMINI_API_KEY),
    ],
  }
})