import { execFile } from 'node:child_process'
import { gifsicle, binWrapper } from '../dist/index.js'
import { resolve } from 'node:path'
import { cwd } from 'node:process'

const __dirname = cwd()
const file = resolve(__dirname, 'test', 'input.gif')
const out = resolve(__dirname, 'test', 'output.gif')

execFile(gifsicle, [file, '-o', out], (error) => {
  if (error) throw error
  console.log('Image minified!')
})

console.log('gifsicle:', gifsicle)
console.log('binWrapper:', binWrapper)
