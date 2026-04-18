# gifsicle-neo

[![GitHub](https://img.shields.io/badge/github-llcawc/gifsicle-neo-blue)](https://github.com/llcawc/gifsicle-neo)

> **Fork notice**: This is a maintained fork of the original [`gifsicle-bin`](https://github.com/imagemin/gifsicle-bin) package. The original package is no longer actively updated. This fork includes several improvements and modernizations.

> gifsicle manipulates GIF image files in many different ways. Depending on command line options, it can merge several GIFs into a GIF animation; explode an animation into its component frames; change individual frames in an animation; turn interlacing on and off; add transparency and much more.

You probably want [`psimage`](https://github.com/llcawc/psimage) instead.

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
$ npm install gifsicle
```

## Usage

```js
import { execFile } from "node:child_process";
import gifsicle from "gifsicle";

execFile(gifsicle, ["-o", "output.gif", "input.gif"], (error) => {
  console.log("Image minified!");
});
```

## CLI

```
$ npm install --global gifsicle
```

```
$ gifsicle --help
```

## License

MIT License. Copyright (c) 2026 pasmurno by [llcawc](https://github.com/llcawc). Made with ❤️ to beautiful architecture.
