import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { execa } from 'execa'

/**
 * Interface for building binaries from source archives
 * Интерфейс для сборки бинарных файлов из исходных архивов
 */
interface BinBuild {
  file(source: string, commands: string[]): Promise<void>
}

/**
 * Minimal replacement for bin-build's file function.
 * Extracts a .tar.gz archive and runs shell commands in the extracted directory.
 * Минимальная замена функции file из bin-build.
 * Распаковывает архив .tar.gz и выполняет shell-команды в распакованной директории.
 * @param source Path to .tar.gz archive / Путь к архиву .tar.gz
 * @param commands Array of shell commands to execute sequentially / Массив shell-команд для последовательного выполнения
 */
export async function file(source: string, commands: string[]): Promise<void> {
  // Create a temporary directory / Создать временную директорию
  const tempDir = await mkdtemp(join(tmpdir(), 'gifsicle-build-'))
  try {
    // Extract archive / Распаковать архив
    await execa('tar', ['-xzf', source, '-C', tempDir, '--strip-components=1'], { stdio: 'inherit' })

    // Execute each command in the extracted directory / Выполнить каждую команду в распакованной директории
    for (const cmd of commands) {
      // Split command into program and args (simple approach) / Разделить команду на программу и аргументы (простой подход)
      const [program, ...args] = cmd.split(' ')
      await execa(program, args, { cwd: tempDir, stdio: 'inherit' })
    }
  } finally {
    // Clean up temporary directory / Очистить временную директорию
    await rm(tempDir, { recursive: true, force: true })
  }
}

/**
 * Default BinBuild instance
 * Экземпляр BinBuild по умолчанию
 */
const binBuild: BinBuild = { file }
export { binBuild }
export { type BinBuild }
