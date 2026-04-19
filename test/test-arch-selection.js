import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { BinWrapper } from '../dist/bin-wrapper.js'

const vendorPath = fileURLToPath(new URL('./vendor', import.meta.url))

// Переопределяем process.platform и process.arch для тестирования
const originalPlatform = process.platform
const originalArch = process.arch

function simulate(platform, arch) {
  Object.defineProperty(process, 'platform', { value: platform, writable: true })
  Object.defineProperty(process, 'arch', { value: arch, writable: true })
}

function restore() {
  Object.defineProperty(process, 'platform', { value: originalPlatform, writable: true })
  Object.defineProperty(process, 'arch', { value: originalArch, writable: true })
}

console.log('=== Тестирование выбора бинарника по архитектуре ===\n')

const testCases = [
  { platform: 'win32', arch: 'ia32', expectedArch: 'x86', expectedPath: 'win/x86/gifsicle.exe' },
  { platform: 'win32', arch: 'x64', expectedArch: 'x64', expectedPath: 'win/x64/gifsicle.exe' },
  { platform: 'linux', arch: 'ia32', expectedArch: 'x86', expectedPath: 'linux/x86/gifsicle' },
  { platform: 'linux', arch: 'x64', expectedArch: 'x64', expectedPath: 'linux/x64/gifsicle' },
  { platform: 'darwin', arch: 'x64', expectedArch: undefined, expectedPath: 'macos/gifsicle' },
  { platform: 'freebsd', arch: 'ia32', expectedArch: 'x86', expectedPath: 'freebsd/x86/gifsicle' },
  { platform: 'freebsd', arch: 'x64', expectedArch: 'x64', expectedPath: 'freebsd/x64/gifsicle' },
]

let allPassed = true

for (const tc of testCases) {
  simulate(tc.platform, tc.arch)
  const bin = new BinWrapper()
    .src(join(vendorPath, 'macos', 'gifsicle'), 'darwin')
    .src(join(vendorPath, 'linux', 'x86', 'gifsicle'), 'linux', 'x86')
    .src(join(vendorPath, 'linux', 'x64', 'gifsicle'), 'linux', 'x64')
    .src(join(vendorPath, 'freebsd', 'x86', 'gifsicle'), 'freebsd', 'x86')
    .src(join(vendorPath, 'freebsd', 'x64', 'gifsicle'), 'freebsd', 'x64')
    .src(join(vendorPath, 'win', 'x86', 'gifsicle.exe'), 'win32', 'x86')
    .src(join(vendorPath, 'win', 'x64', 'gifsicle.exe'), 'win32', 'x64')
    .dest(vendorPath)
    .use(tc.platform === 'win32' ? 'gifsicle.exe' : 'gifsicle')

  const path = bin.path()
  const expected = join(vendorPath, tc.expectedPath)
  const passed = path === expected
  if (!passed) {
    allPassed = false
    console.log(`❌ ${tc.platform}/${tc.arch} (нормализовано ${tc.expectedArch})`)
    console.log(`   Ожидалось: ${expected}`)
    console.log(`   Получено:  ${path}`)
  } else {
    console.log(`✅ ${tc.platform}/${tc.arch} -> ${tc.expectedPath}`)
  }
}

restore()

console.log('\n' + (allPassed ? 'Все тесты пройдены.' : 'Некоторые тесты не пройдены.'))
process.exit(allPassed ? 0 : 1)
