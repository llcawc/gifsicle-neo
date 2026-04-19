import { BinWrapper } from "./bin-wrapper.js";

//#region src/index.d.ts
/**
 * Pre‑configured BinWrapper instance for gifsicle
 * Предварительно настроенный экземпляр BinWrapper для gifsicle
 */
declare const binWrapper: BinWrapper;
/**
 * Resolved path to the gifsicle binary
 * Определённый путь к бинарному файлу gifsicle
 */
declare const gifsicle: string;
//#endregion
export { binWrapper as bin, gifsicle };