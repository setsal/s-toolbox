import { defineConfig, type Plugin } from 'vite';
import preact from '@preact/preset-vite';

function strictBuildCsp(): Plugin {
  return {
    name: 'strict-build-csp',
    apply: 'build',
    transformIndexHtml(html) {
      return html.replace(
        "connect-src 'self' ws: wss:;",
        "connect-src 'none';"
      );
    },
  };
}

export default defineConfig({
  plugins: [preact(), strictBuildCsp()],
  build: {
    target: 'es2022',
    minify: 'esbuild',
    sourcemap: false,
  },
});
