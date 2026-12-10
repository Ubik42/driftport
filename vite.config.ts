import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // 相对路径：构建产物可放在任意子路径下（GitHub Pages）
  base: './',
  plugins: [react()],
})
