const path = require('path');
const DotEnvWebpackPlugin = require('dotenv-webpack');
const ZipWebpackPlugin = require('zip-webpack-plugin');

const entry = {
    ViewerRequest: './src/ViewerRequest.ts',
    OriginResponse: './src/OriginResponse.ts',
    S3OriginRequest: './src/S3OriginRequest.ts',
};

// Idea taken from https://github.com/erikdesjardins/zip-webpack-plugin/issues/19#issuecomment-446887450
const zipPlugins = Object.keys(entry).map(
  entryName =>
      new ZipWebpackPlugin({
          include: new RegExp(`${entryName}\.js$`),
          filename: entryName
      })
);

module.exports = {
  entry,
  target: "node",
  plugins: [
      new DotEnvWebpackPlugin({
          path: path.resolve('.cloud.env')
      }),
      ...zipPlugins
  ],
  module: {
      rules: [
          {
              test: /\.ts$/,
              use: 'ts-loader',
              exclude: /node_modules/,
          }
      ]
  },
  resolve: {
      extensions: ['.ts', '...'],
  },
  output: {
      path: `${process.cwd()}/dist`,
      filename: "[name].js",
      libraryTarget: "commonjs",
  },
};
