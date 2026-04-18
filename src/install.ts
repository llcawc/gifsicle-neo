import { constants } from 'node:fs'
import fs from 'node:fs/promises'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

import { execa } from 'execa'

import binBuild from './bin-build.js'
import { binWrapper as bin } from './gifsicle.js'

/**
 * Check if a command is available in the system PATH.
 * Проверить, доступна ли команда в системном PATH.
 */
async function hasCommand(command: string): Promise<boolean> {
  // Try to run the command with --version first (works for most tools)
  // Попробовать запустить команду с --version (работает для большинства инструментов)
  try {
    await execa(command, ['--version'], { stdio: 'ignore', reject: false })
    return true
  } catch {
    // fallthrough
  }

  // Fallback to which/command -v
  // Резервный вариант: which/command -v
  try {
    // Prefer 'command -v' over 'which' as it's built-in
    // Предпочитать 'command -v' вместо 'which', так как это встроенная команда
    await execa('sh', ['-c', `command -v ${command}`], { stdio: 'ignore', reject: false })
    return true
  } catch {
    return false
  }
}

/**
 * Ensure the binary file is executable, fixing permissions if needed.
 * Убедиться, что бинарный файл исполняемый, исправить права доступа при необходимости.
 */
async function ensureBinaryExecutable(binaryPath: string): Promise<void> {
  try {
    await fs.access(binaryPath, constants.X_OK)
  } catch {
    // Not executable, try to chmod +x
    // Не исполняемый, попробовать chmod +x
    console.warn(`Binary ${binaryPath} is not executable, attempting to fix permissions...`)
    try {
      await fs.chmod(binaryPath, 0o755)
      console.warn('Permissions fixed.')
    } catch (chmodError) {
      console.warn(
        `Failed to make binary executable: ${chmodError instanceof Error ? chmodError.message : String(chmodError)}`,
      )
    }
  }
}

/**
 * Check for required build tools and print helpful instructions if missing.
 * Проверить наличие необходимых инструментов сборки и вывести инструкции, если они отсутствуют.
 */
async function ensureBuildTools(): Promise<void> {
  const required = ['autoreconf', 'make', 'gcc', 'tar']
  const missing: string[] = []

  for (const cmd of required) {
    if (!(await hasCommand(cmd))) {
      missing.push(cmd)
    }
  }

  if (missing.length > 0) {
    console.error('Missing required build tools:', missing.join(', '))
    console.error('')
    console.error('On Debian/Ubuntu WSL, install them with:')
    console.error('  sudo apt-get update && sudo apt-get install -y autoconf automake make gcc libtool tar')
    console.error('')
    console.error('On Alpine WSL:')
    console.error('  apk add autoconf automake make gcc libtool tar')
    console.error('')
    console.error('On Fedora/CentOS WSL:')
    console.error('  sudo dnf install autoconf automake make gcc libtool tar')
    console.error('')
    throw new Error('Build tools missing')
  }
}

/**
 * Check for giflib development files and warn if missing.
 * Проверить наличие файлов разработки giflib и предупредить, если они отсутствуют.
 */
async function checkGifLib(): Promise<void> {
  try {
    await execa('pkg-config', ['--exists', 'giflib'], { stdio: 'ignore', reject: false })
  } catch {
    // pkg-config not installed or giflib not found
    // pkg-config не установлен или giflib не найден
    console.warn('giflib development files may be missing.')
    console.warn('On Debian/Ubuntu WSL, install libgif-dev:')
    console.warn('  sudo apt-get install libgif-dev')
    console.warn('On Alpine WSL:')
    console.warn('  apk add giflib-dev')
    console.warn('On Fedora/CentOS WSL:')
    console.warn('  sudo dnf install giflib-devel')
  }
}
/**
 * Main installation routine: test existing binary, fall back to source compilation
 * Основная процедура установки: проверить существующий бинарный файл, при неудаче — сборка из исходников
 */
;(async () => {
  try {
    const binaryPath = bin.path()
    await ensureBinaryExecutable(binaryPath)
    await bin.run(['--version'])
    console.log('gifsicle pre-build test passed successfully')
  } catch (error) {
    console.warn(error instanceof Error ? error.message : String(error))
    console.warn('gifsicle pre-build test failed')
    console.info('compiling from source')

    try {
      await ensureBuildTools()
    } catch (error) {
      console.error(error instanceof Error ? error.message : String(error))
      console.error('Cannot proceed with source compilation.')
      console.error('Please install the required build tools and try again.')
      process.exit(1)
    }

    await checkGifLib()

    const config = [
      './configure --disable-gifview --disable-gifdiff',
      `--prefix="${bin.dest()}" --bindir="${bin.dest()}"`,
    ].join(' ')

    try {
      const source = fileURLToPath(new URL('../vendor/source/gifsicle-1.96.tar.gz', import.meta.url))
      await binBuild.file(source, ['autoreconf -ivf', config, 'make install'])

      console.log('gifsicle built successfully')
    } catch (error) {
      console.error(error instanceof Error ? error.stack : String(error))
      console.error('')
      console.error('Build failed. This could be due to:')
      console.error('1. Insufficient permissions (try running with sudo)')
      console.error('2. Missing libraries (libgif-dev, etc.)')
      console.error('3. Network issues (if downloading dependencies)')
      console.error('')
      console.error('For WSL, ensure you have the necessary development packages:')
      console.error('  sudo apt-get install libgif-dev')

      // eslint-disable-next-line unicorn/no-process-exit
      process.exit(1)
    }
  }
})()
