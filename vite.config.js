import { defineConfig } from 'vite';
export default defineConfig({
    base: './',
    build: {
        target: 'es2022',
        outDir: 'dist',
        rollupOptions: {
            output: {
                manualChunks: {
                    three: ['three']
                }
            }
        }
    },
    server: {
        port: 5173,
        open: true
    }
});
//# sourceMappingURL=vite.config.js.map