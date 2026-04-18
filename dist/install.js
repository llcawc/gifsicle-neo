import { join, normalize } from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { execa } from "execa";
import { constants } from "node:fs";
import fs, { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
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
//#region src/bin-wrapper.ts
/**
* Binary wrapper for platform-specific executable distribution
* Обёртка для бинарных файлов с поддержкой платформ
*/
var BinWrapper = class {
	entries = [];
	destination = "";
	binaryName = "";
	/**
	* Add a source URL for a specific OS/architecture
	* Добавить источник для определённой ОС/архитектуры
	*/
	src(url, os, arch) {
		this.entries.push({
			url,
			os,
			arch
		});
		return this;
	}
	dest(directory) {
		if (directory === void 0) return this.destination;
		this.destination = directory;
		return this;
	}
	/**
	* Set the binary name to use
	* Установить имя бинарного файла для использования
	*/
	use(binary) {
		this.binaryName = binary;
		return this;
	}
	/**
	* Find the appropriate source URL for the current platform
	* Найти подходящий URL источника для текущей платформы
	*/
	findSrc() {
		const { platform, arch } = process;
		for (const entry of this.entries) {
			const osMatch = entry.os === void 0 || entry.os === platform;
			const archMatch = entry.arch === void 0 || entry.arch === arch;
			if (osMatch && archMatch) return entry.url;
		}
		return this.entries[0]?.url;
	}
	/**
	* Get the path to the binary (either source URL or local path)
	* Получить путь к бинарному файлу (либо URL источника, либо локальный путь)
	*/
	path() {
		const src = this.findSrc();
		if (src) return src;
		if (!this.destination) throw new Error("Destination not set");
		if (!this.binaryName) throw new Error("Binary name not set");
		return join(this.destination, this.binaryName);
	}
	/**
	* Run the binary with given arguments
	* Запустить бинарный файл с указанными аргументами
	*/
	async run(args) {
		await execa(this.path(), args, { stdio: "inherit" });
	}
	/**
	* Get the binary version (not implemented for gifsicle)
	* Получить версию бинарного файла (не реализовано для gifsicle)
	*/
	version() {
		return "";
	}
};
//#endregion
//#region src/gifsicle.ts
/**
* Path to the vendor directory containing platform-specific binaries
* Путь к директории vendor с платформозависимыми бинарными файлами
*/
const vendorPath = fileURLToPath(new URL("../vendor", import.meta.url));
/**
* Pre‑configured BinWrapper instance for gifsicle
* Предварительно настроенный экземпляр BinWrapper для gifsicle
*/
const binWrapper = new BinWrapper().src(normalize(`${vendorPath}/macos/gifsicle`), "darwin").src(normalize(`${vendorPath}/linux/x86/gifsicle`), "linux", "x86").src(normalize(`${vendorPath}/linux/x64/gifsicle`), "linux", "x64").src(normalize(`${vendorPath}/freebsd/x86/gifsicle`), "freebsd", "x86").src(normalize(`${vendorPath}/freebsd/x64/gifsicle`), "freebsd", "x64").src(normalize(`${vendorPath}/win/x86/gifsicle.exe`), "win32", "x86").src(normalize(`${vendorPath}/win/x64/gifsicle.exe`), "win32", "x64").dest(vendorPath).use(process.platform === "win32" ? "gifsicle.exe" : "gifsicle");
normalize(binWrapper.path());
//#endregion
//#region src/install.ts
/**
* Check if a command is available in the system PATH.
* Проверить, доступна ли команда в системном PATH.
*/
async function hasCommand(command) {
	try {
		await execa(command, ["--version"], {
			stdio: "ignore",
			reject: false
		});
		return true;
	} catch {}
	try {
		await execa("sh", ["-c", `command -v ${command}`], {
			stdio: "ignore",
			reject: false
		});
		return true;
	} catch {
		return false;
	}
}
/**
* Ensure the binary file is executable, fixing permissions if needed.
* Убедиться, что бинарный файл исполняемый, исправить права доступа при необходимости.
*/
async function ensureBinaryExecutable(binaryPath) {
	try {
		await fs.access(binaryPath, constants.X_OK);
	} catch {
		console.warn(`Binary ${binaryPath} is not executable, attempting to fix permissions...`);
		try {
			await fs.chmod(binaryPath, 493);
			console.warn("Permissions fixed.");
		} catch (chmodError) {
			console.warn(`Failed to make binary executable: ${chmodError instanceof Error ? chmodError.message : String(chmodError)}`);
		}
	}
}
/**
* Check for required build tools and print helpful instructions if missing.
* Проверить наличие необходимых инструментов сборки и вывести инструкции, если они отсутствуют.
*/
async function ensureBuildTools() {
	const required = [
		"autoreconf",
		"make",
		"gcc",
		"tar"
	];
	const missing = [];
	for (const cmd of required) if (!await hasCommand(cmd)) missing.push(cmd);
	if (missing.length > 0) {
		console.error("Missing required build tools:", missing.join(", "));
		console.error("");
		console.error("On Debian/Ubuntu WSL, install them with:");
		console.error("  sudo apt-get update && sudo apt-get install -y autoconf automake make gcc libtool tar");
		console.error("");
		console.error("On Alpine WSL:");
		console.error("  apk add autoconf automake make gcc libtool tar");
		console.error("");
		console.error("On Fedora/CentOS WSL:");
		console.error("  sudo dnf install autoconf automake make gcc libtool tar");
		console.error("");
		throw new Error("Build tools missing");
	}
}
/**
* Check for giflib development files and warn if missing.
* Проверить наличие файлов разработки giflib и предупредить, если они отсутствуют.
*/
async function checkGifLib() {
	try {
		await execa("pkg-config", ["--exists", "giflib"], {
			stdio: "ignore",
			reject: false
		});
	} catch {
		console.warn("giflib development files may be missing.");
		console.warn("On Debian/Ubuntu WSL, install libgif-dev:");
		console.warn("  sudo apt-get install libgif-dev");
		console.warn("On Alpine WSL:");
		console.warn("  apk add giflib-dev");
		console.warn("On Fedora/CentOS WSL:");
		console.warn("  sudo dnf install giflib-devel");
	}
}
(async () => {
	try {
		await ensureBinaryExecutable(binWrapper.path());
		await binWrapper.run(["--version"]);
		console.log("gifsicle pre-build test passed successfully");
	} catch (error) {
		console.warn(error instanceof Error ? error.message : String(error));
		console.warn("gifsicle pre-build test failed");
		console.info("compiling from source");
		try {
			await ensureBuildTools();
		} catch (error) {
			console.error(error instanceof Error ? error.message : String(error));
			console.error("Cannot proceed with source compilation.");
			console.error("Please install the required build tools and try again.");
			process.exit(1);
		}
		await checkGifLib();
		const config = ["./configure --disable-gifview --disable-gifdiff", `--prefix="${binWrapper.dest()}" --bindir="${binWrapper.dest()}"`].join(" ");
		try {
			const source = fileURLToPath(new URL("../vendor/source/gifsicle-1.96.tar.gz", import.meta.url));
			await binBuild.file(source, [
				"autoreconf -ivf",
				config,
				"make install"
			]);
			console.log("gifsicle built successfully");
		} catch (error) {
			console.error(error instanceof Error ? error.stack : String(error));
			console.error("");
			console.error("Build failed. This could be due to:");
			console.error("1. Insufficient permissions (try running with sudo)");
			console.error("2. Missing libraries (libgif-dev, etc.)");
			console.error("3. Network issues (if downloading dependencies)");
			console.error("");
			console.error("For WSL, ensure you have the necessary development packages:");
			console.error("  sudo apt-get install libgif-dev");
			process.exit(1);
		}
	}
})();
//#endregion
export {};
