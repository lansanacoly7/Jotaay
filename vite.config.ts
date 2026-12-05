import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

declare const process: { env: Record<string, string | undefined> }
const backend = process.env.JOTAAY_API ?? 'http://127.0.0.1:8000'
// changeOrigin désactivé : Django doit voir l'hôte du site pour valider le jeton CSRF.
const proxy = { target: backend, changeOrigin: false }

export default defineConfig({ plugins: [react()], server: { proxy: { '/api': proxy, '/media': proxy } } })
