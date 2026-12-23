import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Site beebak.com kök alan adından yayınlanır (public/CNAME), bu yüzden base '/'.
export default defineConfig({ plugins: [react()], base: '/' })
