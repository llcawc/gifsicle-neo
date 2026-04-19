import { binBuild } from "./bin-build.js";
import { bin as binWrapper } from "./index.js";
import fs from "node:fs/promises";
import { execa } from "execa";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { constants } from "node:fs";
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
