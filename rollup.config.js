import peerDepsExternal from 'rollup-plugin-peer-deps-external';
import resolve from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import typescript from 'rollup-plugin-typescript2';
import sass from 'rollup-plugin-sass';
import eslint from '@rollup/plugin-eslint';
import del from 'rollup-plugin-delete';
import babel from '@rollup/plugin-babel';
import fs from 'fs';
import path from 'path';
import packageJson from './package.json';

const getOutput = (path, format) => ({
  file: path,
  format: format,
  sourcemap: false,
  compact: true,
  exports: 'named',
});

const getConfig = () => ({
  input: 'src/index.ts',
  output: [getOutput(packageJson.main, 'cjs'), getOutput(packageJson.module, 'esm')],
  external: Object.keys(packageJson.dependencies || {}),
  context: 'window',
  onwarn(warning, warn) {
    // 'Unused external imports' 경고 중에서 react의 useMemo, useCallback 관련은 무시
    if (
      warning.code === 'UNUSED_EXTERNAL_IMPORT' &&
      warning.exporter === 'react' &&
      (warning.names.includes('useMemo') || warning.names.includes('useCallback'))
    ) {
      return;
    }
    warn(warning);
  },
  plugins: [
    (typeof del === 'function' ? del : del.default)({ targets: 'dist/*' }),
    peerDepsExternal(),
    eslint({
      throwOnError: true,
      throwOnWarning: true,
      include: ['src/**'],
      exclude: ['node_modules/**', 'dist/**', 'examples/**', 'test/**'],
    }),
    typescript({
      useTsconfigDeclarationDir: true,
      tsconfigOverride: {
        compilerOptions: {
          emitDeclarationOnly: true,
        },
      },
    }),
    babel({
      babelHelpers: 'bundled',
      extensions: ['.js', '.jsx', '.ts', '.tsx'],
      exclude: 'node_modules/**',
      presets: ['@babel/preset-env', '@babel/preset-react', '@babel/preset-typescript'],
      plugins: [
        [
          'babel-plugin-react-compiler',
          {
            panicThreshold: 'all_errors',
            logger: {
              logEvent(filename, event) {
                switch (event.kind) {
                  case 'CompileSuccess': {
                    // console.log(`✅ Compiled: ${filename}`);
                    break;
                  }
                  case 'CompileError': {
                    console.log(`❌ Skipped: ${filename}`);
                    break;
                  }
                }
              },
            },
          },
        ],
      ].filter(Boolean),
    }),
    sass({
      insert: true,
      api: 'modern',
      options: {
        style: 'compressed',
      },
    }),
    resolve({ extensions: ['.js', '.jsx', '.ts', '.tsx'] }),
    commonjs({
      include: /node_modules/,
    }),
    // *.private 디렉토리, *.private.d.ts 파일 제거
    {
      name: 'remove-d-ts-plugin',
      generateBundle() {
        const removeFromDir = (dir) => {
          const files = fs.readdirSync(dir);
          files.forEach((file) => {
            const filePath = path.join(dir, file);
            if (fs.statSync(filePath).isDirectory()) {
              if (filePath.endsWith('.private')) {
                fs.rmSync(filePath, { recursive: true, force: true });
              } else {
                removeFromDir(filePath);
              }
            } else {
              if (filePath.endsWith('.private.d.ts')) {
                fs.unlinkSync(filePath);
              }
            }
          });
        };
        removeFromDir('./dist');
      },
    },
  ],
});

export default [getConfig()];
