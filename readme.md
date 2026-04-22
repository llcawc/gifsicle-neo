# gifsicle-neo

[![npm version](https://img.shields.io/npm/v/gifsicle-neo.svg?style=flat&logo=npm)](https://www.npmjs.com/package/gifsicle-neo)
![npm license](https://img.shields.io/npm/l/gifsicle-neo.svg)
[![Node.js Support](https://img.shields.io/node/v/gifsicle-neo.svg?style=flat&logo=node.js)](package.json)
[![Downloads](https://img.shields.io/npm/dm/gifsicle-neo.svg?style=flat&logo=npm)](https://www.npmjs.com/package/gifsicle-neo)

> **Fork notice**: This is a maintained fork of the original [`gifsicle-bin`](https://github.com/imagemin/gifsicle-bin) package. The original package is no longer actively updated. This fork includes several improvements and modernizations.

> gifsicle manipulates GIF image files in many different ways. Depending on command line options, it can merge several GIFs into a GIF animation; explode an animation into its component frames; change individual frames in an animation; turn interlacing on and off; add transparency and much more.

You probably want [`imagemin-gifsicle`](https://github.com/imagemin/imagemin-gifsicle) or [`psimage`](https://github.com/llcawc/psimage) instead.

## Changes and features

- **TypeScript rewrite**: Full TypeScript support with type definitions.
- **ES modules**: Native ES module exports (`.js` files with `type: "module"`).
- **Modern Node.js**: Requires Node.js 20 or higher.
- **Improved installation**: Better error handling and permission fixes.
- **Platform binaries**: Pre‑compiled binaries for macOS, Linux (x86/x64), FreeBSD, and Windows.
- **Updated dependencies**: Uses `execa` for reliable subprocess execution.
- **Build script**: Includes `bin-build` for compiling from source if needed.
- **Linting/formatting**: Integrated `oxlint` and `oxfmt` for code quality.

## Install

```
$ npm install gifsicle-neo
```

## Usage

```js
import { execFile } from "node:child_process";
import { gifsicle } from "gifsicle-neo";
import { resolve } from "node:path";
import { cwd } from "node:process";

const __dirname = cwd();
const file = resolve(__dirname, "images", "input.gif");
const out = resolve(__dirname, "images", "output.gif");

execFile(gifsicle, [file, "-o", out], (error) => {
  if (error) throw error;
  console.log("Image minified!");
});
```

## CLI

```
$ npm install --global gifsicle-neo
```

```
$ gifsicle --help
```

## License

MIT License. Copyright (c) 2026 pasmurno by [llcawc](https://github.com/llcawc). Made with ❤️ to beautiful architecture.
