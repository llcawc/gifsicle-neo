import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execa } from "execa";
//#region src/bin-build.ts
/**
* Minimal replacement for bin-build's file function.
* Extracts a .tar.gz archive and runs shell commands in the extracted directory.
* Минимальная замена функции file из bin-build.
* Распаковывает архив .tar.gz и выполняет shell-команды в распакованной директории.
* @param source Path to .tar.gz archive / Путь к архиву .tar.gz
* @param commands Array of shell commands to execute sequentially / Массив shell-команд для последовательного выполнения
*/
async function file(source, commands) {
	const tempDir = await mkdtemp(join(tmpdir(), "gifsicle-build-"));
	try {
		await execa("tar", [
			"-xzf",
			source,
			"-C",
			tempDir,
			"--strip-components=1"
		], { stdio: "inherit" });
		for (const cmd of commands) {
			const [program, ...args] = cmd.split(" ");
			await execa(program, args, {
				cwd: tempDir,
				stdio: "inherit"
			});
		}
	} finally {
		await rm(tempDir, {
			recursive: true,
			force: true
		});
	}
}
/**
* Default BinBuild instance
* Экземпляр BinBuild по умолчанию
*/
const binBuild = { file };
//#endregion
export { binBuild, file };
