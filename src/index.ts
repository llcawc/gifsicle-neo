import { join, normalize } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

import { execa } from 'execa'

//# bin-wrapper.ts

/**
 * Source entry definition for binary downloads
 * Определение источника для загрузки бинарных файлов
 */
interface SrcEntry {
  url: string
  os?: string
  arch?: string
}

/**
 * Binary wrapper for platform-specific executable distribution
 * Обёртка для бинарных файлов с поддержкой платформ
 */
class BinWrapper {
  private entries: SrcEntry[] = []
  private destination: string = ''
  private binaryName: string = ''

  /**
   * Add a source URL for a specific OS/architecture
   * Добавить источник для определённой ОС/архитектуры
   */
  src(url: string, os?: string, arch?: string): this {
    this.entries.push({ url, os, arch })
    return this
  }

  /**
   * Get or set the destination directory
   * Получить или установить целевую директорию
   */
  dest(): string
  dest(directory: string): this
  dest(directory?: string): this | string {
    if (directory === undefined) {
      return this.destination
    }
    this.destination = directory
    return this
  }

  /**
   * Set the binary name to use
   * Установить имя бинарного файла для использования
   */
  use(binary: string): this {
    this.binaryName = binary
    return this
  }

  /**
   * Find the appropriate source URL for the current platform
   * Найти подходящий URL источника для текущей платформы
   */
  private findSrc(): string | undefined {
    const { platform, arch } = process
    for (const entry of this.entries) {
      const osMatch = entry.os === undefined || entry.os === platform
      const archMatch = entry.arch === undefined || entry.arch === arch
      if (osMatch && archMatch) {
        return entry.url
      }
    }
    return this.entries[0]?.url
  }

  /**
   * Get the path to the binary (either source URL or local path)
   * Получить путь к бинарному файлу (либо URL источника, либо локальный путь)
   */
  path(): string {
    // If we have src entries, use the matching one
    const src = this.findSrc()
    if (src) {
      return src
    }
    // Fallback to legacy behavior
    if (!this.destination) {
      throw new Error('Destination not set')
    }
    if (!this.binaryName) {
      throw new Error('Binary name not set')
    }
    return join(this.destination, this.binaryName)
  }

  /**
   * Run the binary with given arguments
   * Запустить бинарный файл с указанными аргументами
   */
  async run(args: string[]): Promise<void> {
    const binaryPath = this.path()
    await execa(binaryPath, args, { stdio: 'inherit' })
  }

  /**
   * Get the binary version (not implemented for gifsicle)
   * Получить версию бинарного файла (не реализовано для gifsicle)
   */
  version(): string {
    // Возвращаем версию бинарника, если нужно.
    // Поскольку gifsicle не предоставляет версию через этот метод,
    // можно вернуть пустую строку или попытаться выполнить --version.
    // Для простоты возвращаем пустую строку.
    // Return binary version if needed.
    // Since gifsicle doesn't provide version via this method,
    // we can return empty string or try to execute --version.
    // For simplicity, return empty string.
    return ''
  }
}

//# gifsicle.ts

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
