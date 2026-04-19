//#region src/bin-build.d.ts
/**
 * Interface for building binaries from source archives
 * Интерфейс для сборки бинарных файлов из исходных архивов
 */
interface BinBuild {
  file(source: string, commands: string[]): Promise<void>;
}
/**
 * Minimal replacement for bin-build's file function.
 * Extracts a .tar.gz archive and runs shell commands in the extracted directory.
 * Минимальная замена функции file из bin-build.
 * Распаковывает архив .tar.gz и выполняет shell-команды в распакованной директории.
 * @param source Path to .tar.gz archive / Путь к архиву .tar.gz
 * @param commands Array of shell commands to execute sequentially / Массив shell-команд для последовательного выполнения
 */
declare function file(source: string, commands: string[]): Promise<void>;
/**
 * Default BinBuild instance
 * Экземпляр BinBuild по умолчанию
 */
declare const binBuild: BinBuild;
//#endregion
export { type BinBuild, binBuild, file };