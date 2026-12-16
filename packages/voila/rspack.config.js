// Copyright (c) Jupyter Development Team.
// Copyright (c) Voila Development Team.
// Distributed under the terms of the Modified BSD License.

const fs = require('fs-extra');
const path = require('path');
const rspack = require('@rspack/core');
const merge = require('webpack-merge').default;
const { ModuleFederationPlugin } = rspack.container;
const Build = require('@jupyter/builder').Build;
const baseConfig = require('@jupyter/builder/lib/webpack.config.base');

const data = require('./package.json');

const names = Object.keys(data.dependencies).filter((name) => {
  if (name === 'style-mod') {
    return false;
  }

  const packageData = require(path.join(name, 'package.json'));
  return packageData.jupyterlab !== undefined;
});

// Ensure a clear build directory.
const buildDir = path.resolve(__dirname, 'build');
if (fs.existsSync(buildDir)) {
  fs.removeSync(buildDir);
}
fs.ensureDirSync(buildDir);

// Copy files to the build directory
const libDir = path.resolve(__dirname, 'lib');
fs.copySync(libDir, buildDir);

const assetDir = path.resolve(
  __dirname,
  '..',
  '..',
  'share',
  'jupyter',
  'voila'
);
const extras = Build.ensureAssets({
  packageNames: names,
  output: assetDir
});

// Make a bootstrap entrypoint
const entryPoint = path.join(buildDir, 'bootstrap.js');
const treeEntryPoint = path.join(buildDir, 'treebootstrap.js');
const revealEntryPoint = path.join(buildDir, 'revealbootstrap.js');

// Also build the style bundle
const styleDir = path.resolve(__dirname, 'style');
const styleEntryPoint = path.join(styleDir, 'index.js');

if (process.env.NODE_ENV === 'production') {
  baseConfig.mode = 'production';
}

const distRoot = path.resolve(
  __dirname,
  '..',
  '..',
  'share',
  'jupyter',
  'voila',
  'templates',
  'base',
  'static'
);

module.exports = [
  merge(baseConfig, {
    mode: 'development',
    entry: {
      voila: ['./publicpath.js', './' + path.relative(__dirname, entryPoint)],
      treepage: [
        './publicpath.js',
        './' + path.relative(__dirname, treeEntryPoint)
      ]
    },
    output: {
      path: distRoot,
      library: {
        type: 'var',
        name: ['_JUPYTERLAB', 'CORE_OUTPUT']
      },
      filename: '[name].js',
      chunkFilename: '[name].voila.js'
    },
    plugins: [
      new ModuleFederationPlugin({
        library: {
          type: 'var',
          name: ['_JUPYTERLAB', 'CORE_LIBRARY_FEDERATION']
        },
        name: 'CORE_FEDERATION',
        shared: {
          ...data.dependencies
        }
      })
    ],
    resolve: {
      fallback: {
        util: require.resolve('util/')
      }
    },
    // mathjax-full uses __dirname: mock it without the Rspack warning.
    node: {
      __dirname: 'mock'
    }
  }),
  merge(baseConfig, {
    entry: './' + path.relative(__dirname, styleEntryPoint),
    mode: 'production',
    output: {
      path: distRoot,
      filename: 'voila-style.js'
    }
  }),
  merge(baseConfig, {
    entry: './' + path.relative(__dirname, revealEntryPoint),
    mode: 'production',
    output: {
      path: distRoot,
      filename: 'reveal.js'
    }
  })
].concat(extras);
