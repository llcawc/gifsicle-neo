import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { gifsicle, binWrapper } from '../src/gifsicle.js'

/**
 * Tests for gifsicle module exports and vendor directory
 * Тесты для модуля gifsicle: экспорты и директория vendor
 */
describe('gifsicle', () => {
  it('should export gifsicle as a string', () => {
    expect(typeof gifsicle).toBe('string')
    expect(gifsicle).toContain('vendor')
    expect(gifsicle).toMatch(/gifsicle(\.exe)?$/)
  })

  it('should export binWrapper instance', () => {
    expect(binWrapper).toBeDefined()
    expect(typeof binWrapper.path).toBe('function')
    expect(binWrapper.path()).toBe(gifsicle)
  })

  it('should have a valid vendor directory', () => {
    const vendorDir = fileURLToPath(new URL('../vendor', import.meta.url))
    expect(fs.existsSync(vendorDir)).toBe(true)
  })
})

/**
 * Tests for BinWrapper instance methods
 * Тесты для методов экземпляра BinWrapper
 */
describe('binWrapper', () => {
  it('should have method run', () => {
    expect(typeof binWrapper.run).toBe('function')
  })

  it('should have method version', () => {
    expect(typeof binWrapper.version).toBe('function')
  })
})
