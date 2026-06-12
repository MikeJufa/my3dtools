import { chromium } from './node_modules/playwright/index.mjs'

const browser = await chromium.launch({ headless: true })
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } })
const page = await ctx.newPage()

const errors = []
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
page.on('pageerror', e => errors.push(e.message))

await page.goto('http://localhost:5173/', { waitUntil: 'networkidle', timeout: 20000 })
await page.waitForTimeout(3000)

await page.screenshot({ path: '/tmp/v2-ss1-load.png' })

const canvas = await page.$('#main-canvas')
const canvasBox = await canvas.boundingBox()
const cx = canvasBox.x + canvasBox.width / 2
const cy = canvasBox.y + canvasBox.height / 2

// Draw room via W key
await page.keyboard.press('w')
await page.waitForTimeout(200)

// 100-pixel grid snaps well to round meter values in the scene
await page.mouse.click(cx - 160, cy - 120)
await page.waitForTimeout(60)
await page.mouse.click(cx + 160, cy - 120)
await page.waitForTimeout(60)
await page.mouse.click(cx + 160, cy + 120)
await page.waitForTimeout(60)
await page.mouse.click(cx - 160, cy + 120)
await page.waitForTimeout(60)
// Close loop — hover slightly off first point, snap should catch it
await page.mouse.move(cx - 160, cy - 125)
await page.waitForTimeout(100)
await page.mouse.click(cx - 160, cy - 120)  // same as first point → close
await page.waitForTimeout(500)
await page.keyboard.press('Escape')
await page.waitForTimeout(200)
await page.screenshot({ path: '/tmp/v2-ss2-room.png' })

// Place a sofa in the middle
const cards = await page.$$('.furniture-card')
console.log('cards:', cards.length)
await cards[0].click()  // sofa
await page.waitForTimeout(300)
await page.mouse.move(cx - 20, cy + 20)
await page.waitForTimeout(150)
await page.mouse.click(cx - 20, cy + 20)
await page.waitForTimeout(200)
await page.keyboard.press('Escape')

// Place coffee table
await cards[5].click()  // coffee table
await page.waitForTimeout(300)
await page.mouse.move(cx + 60, cy - 30)
await page.waitForTimeout(150)
await page.mouse.click(cx + 60, cy - 30)
await page.keyboard.press('Escape')

// 3D view
await page.click('#view-3d')
await page.waitForTimeout(400)
await page.screenshot({ path: '/tmp/v2-ss3-3d.png' })

// Apply a floor material
await page.click('[data-target="panel-materials"]')
await page.waitForTimeout(300)
const floorTab = await page.$('.mat-target-btn:nth-child(2)')
await floorTab?.click()
await page.waitForTimeout(200)
const swatches = await page.$$('.material-swatch')
console.log('floor swatches:', swatches.length)
await swatches[2]?.click()  // dark wood
await page.waitForTimeout(300)
await page.screenshot({ path: '/tmp/v2-ss4-floor-mat.png' })

// Apply wall material
const wallTab = await page.$('.mat-target-btn:nth-child(1)')
await wallTab?.click()
await page.waitForTimeout(200)

// Switch to select tool and click a wall
await page.keyboard.press('v')
await page.waitForTimeout(200)
await page.mouse.click(cx - 160, cy)  // click left wall
await page.waitForTimeout(200)
await page.screenshot({ path: '/tmp/v2-ss5-wall-selected.png' })

// Properties panel
await page.click('[data-target="panel-properties"]')
await page.waitForTimeout(200)
await page.screenshot({ path: '/tmp/v2-ss6-properties.png' })

console.log('JS ERRORS:', errors)
await browser.close()
