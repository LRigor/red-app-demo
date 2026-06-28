import esbuild from 'esbuild';

const ctx = await esbuild.context({
  entryPoints: ['src/main.tsx'],
  bundle: true,
  outdir: 'dist',
  platform: 'browser',
  format: 'esm',
  target: ['es2020'],
  jsx: 'automatic',
  publicPath: '/dist',
  loader: {
    '.ts': 'ts',
    '.tsx': 'tsx',
    '.css': 'css',
    '.png': 'file',
    '.jpg': 'file',
    '.jpeg': 'file',
    '.webp': 'file',
    '.gif': 'file',
    '.svg': 'file',
  },
  sourcemap: true,
  minify: false,
});

await ctx.watch();
const server = await ctx.serve({ servedir: '.', port: 4173 });
console.log(`Dev server running at http://${server.host}:${server.port}`);
