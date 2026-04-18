// https://www.lcdf.org/gifsicle/

import { normalize } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

import { BinWrapper } from './bin-wrapper.js'

/**
 * Path to the vendor directory containing platform-specific binaries
 * Путь к директории vendor с платформозависимыми бинарными файлами
 */
const vendorPath = fileURLToPath(new URL('../vendor', import.meta.url))

/**
 * Pre‑configured BinWrapper instance for gifsicle
 * Предварительно настроенный экземпляр BinWrapper для gifsicle
 */
const binWrapper: BinWrapper = new BinWrapper()
  .src(normalize(`${vendorPath}/macos/gifsicle`), 'darwin')
  .src(normalize(`${vendorPath}/linux/x86/gifsicle`), 'linux', 'x86')
  .src(normalize(`${vendorPath}/linux/x64/gifsicle`), 'linux', 'x64')
  .src(normalize(`${vendorPath}/freebsd/x86/gifsicle`), 'freebsd', 'x86')
  .src(normalize(`${vendorPath}/freebsd/x64/gifsicle`), 'freebsd', 'x64')
  .src(normalize(`${vendorPath}/win/x86/gifsicle.exe`), 'win32', 'x86')
  .src(normalize(`${vendorPath}/win/x64/gifsicle.exe`), 'win32', 'x64')
  .dest(vendorPath)
  .use(process.platform === 'win32' ? 'gifsicle.exe' : 'gifsicle')

/**
 * Resolved path to the gifsicle binary
 * Определённый путь к бинарному файлу gifsicle
 */
const gifsicle: string = normalize(binWrapper.path())

export { gifsicle, binWrapper }
export default binWrapper
