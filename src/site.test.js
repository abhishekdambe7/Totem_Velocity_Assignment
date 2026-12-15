import { readFileSync } from 'node:fs'
import { JSDOM } from 'jsdom'
import { describe, expect, it } from 'vitest'

const source = readFileSync(new URL('../index.html', import.meta.url), 'utf8')

function loadPage() {
  return new JSDOM(source, { url: 'https://totem-tech.test/' })
}

describe('Totem Tech page', () => {
  it('loads one clear headline', () => {
    const { window } = loadPage()

    expect(window.document.querySelectorAll('h1')).toHaveLength(1)
    expect(window.document.querySelector('h1').textContent).toContain('Software that gets you to the outcome.')
  })

  it('shows all three audience paths', () => {
    const { window } = loadPage()

    expect(window.document.querySelector('#enterprise h3').textContent).toBe('Stop paying for expensive friction.')
    expect(window.document.querySelector('#legacy h3').textContent).toBe('Make digital work as hard as your business.')
    expect(window.document.querySelector('#founder h3').textContent).toBe('Build with a product partner.')
  })

  it('provides a working primary contact link', () => {
    const { window } = loadPage()
    const cta = window.document.querySelector('.hero-cta')

    expect(cta.getAttribute('href')).toBe('#contact')
    expect(window.document.querySelector(cta.getAttribute('href'))).toBeTruthy()
    expect(cta.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }))).toBe(true)
  })

  it('uses a native keyboard-operable mobile menu', () => {
    const { window } = loadPage()
    const menu = window.document.querySelector('.mobile-menu')

    expect(menu.querySelector('summary').getAttribute('aria-label')).toBe('Toggle navigation menu')
    expect(menu.querySelectorAll('nav a')).toHaveLength(4)
  })
})
