import * as THREE from 'three'
import type { TextureType } from '../types/materials'

const SIZE = 512

export class TextureCache {
  private cache = new Map<string, THREE.CanvasTexture>()

  get(type: TextureType, _color: number): THREE.CanvasTexture {
    const key = `${type}`
    if (this.cache.has(key)) return this.cache.get(key)!

    const canvas = document.createElement('canvas')
    canvas.width = SIZE
    canvas.height = SIZE
    const ctx = canvas.getContext('2d')!

    switch (type) {
      case 'brick': this.drawBrick(ctx); break
      case 'wood-parquet': this.drawWoodParquet(ctx); break
      case 'wood-plank': this.drawWoodPlank(ctx); break
      case 'tile': this.drawTile(ctx); break
      case 'marble': this.drawMarble(ctx); break
      case 'carpet': this.drawCarpet(ctx); break
      case 'concrete': this.drawConcrete(ctx); break
    }

    const tex = new THREE.CanvasTexture(canvas)
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping
    this.cache.set(key, tex)
    return tex
  }

  private drawBrick(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = '#b5614a'
    ctx.fillRect(0, 0, SIZE, SIZE)
    const bw = 120, bh = 50, mortar = 6
    ctx.fillStyle = '#8a7060'
    for (let row = 0; row < SIZE / bh + 1; row++) {
      for (let col = -1; col < SIZE / bw + 1; col++) {
        const offset = row % 2 === 0 ? 0 : bw / 2
        const x = col * bw + offset + mortar / 2
        const y = row * bh + mortar / 2
        ctx.fillRect(x, y, bw - mortar, bh - mortar)
      }
    }
    // Add subtle variation
    ctx.fillStyle = 'rgba(0,0,0,0.05)'
    for (let i = 0; i < 200; i++) {
      ctx.fillRect(Math.random() * SIZE, Math.random() * SIZE, Math.random() * 20 + 5, Math.random() * 8 + 2)
    }
  }

  private drawWoodParquet(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = '#c8a070'
    ctx.fillRect(0, 0, SIZE, SIZE)
    const tw = 64
    for (let row = 0; row < SIZE / tw + 1; row++) {
      for (let col = 0; col < SIZE / tw + 1; col++) {
        const x = col * tw, y = row * tw
        ctx.save()
        ctx.strokeStyle = 'rgba(100,70,30,0.25)'
        ctx.lineWidth = 1.5
        if ((row + col) % 2 === 0) {
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + tw, y + tw); ctx.stroke()
          ctx.beginPath(); ctx.moveTo(x + tw, y); ctx.lineTo(x, y + tw); ctx.stroke()
        } else {
          // horizontal planks
          for (let i = 1; i < 4; i++) {
            ctx.beginPath(); ctx.moveTo(x, y + i * tw / 4); ctx.lineTo(x + tw, y + i * tw / 4); ctx.stroke()
          }
        }
        ctx.restore()
      }
    }
  }

  private drawWoodPlank(ctx: CanvasRenderingContext2D): void {
    const colors = ['#b8884e', '#c8986e', '#a8784e', '#d0a070']
    const pw = SIZE / 4
    for (let col = 0; col < 4; col++) {
      ctx.fillStyle = colors[col % colors.length]!
      ctx.fillRect(col * pw, 0, pw, SIZE)
      // grain lines
      ctx.strokeStyle = 'rgba(80,50,20,0.15)'
      ctx.lineWidth = 1
      for (let i = 0; i < 20; i++) {
        const x = col * pw + Math.random() * pw
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + (Math.random() - 0.5) * 20, SIZE); ctx.stroke()
      }
    }
    // plank dividers
    ctx.strokeStyle = 'rgba(80,50,20,0.4)'
    ctx.lineWidth = 2
    for (let col = 1; col < 4; col++) {
      ctx.beginPath(); ctx.moveTo(col * pw, 0); ctx.lineTo(col * pw, SIZE); ctx.stroke()
    }
  }

  private drawTile(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = '#e8e8e0'
    ctx.fillRect(0, 0, SIZE, SIZE)
    const tw = 128
    ctx.strokeStyle = 'rgba(160,160,155,0.7)'
    ctx.lineWidth = 3
    for (let x = 0; x <= SIZE; x += tw) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, SIZE); ctx.stroke()
    }
    for (let y = 0; y <= SIZE; y += tw) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(SIZE, y); ctx.stroke()
    }
  }

  private drawMarble(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = '#e8e0d8'
    ctx.fillRect(0, 0, SIZE, SIZE)
    ctx.strokeStyle = 'rgba(160,145,130,0.4)'
    ctx.lineWidth = 2
    for (let i = 0; i < 8; i++) {
      const y0 = Math.random() * SIZE
      ctx.beginPath()
      ctx.moveTo(0, y0)
      for (let x = 0; x <= SIZE; x += 20) {
        ctx.lineTo(x, y0 + Math.sin(x * 0.02 + i) * 40 + Math.sin(x * 0.05) * 20)
      }
      ctx.stroke()
    }
  }

  private drawCarpet(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = '#a0a0a0'
    ctx.fillRect(0, 0, SIZE, SIZE)
    for (let i = 0; i < 4000; i++) {
      const x = Math.random() * SIZE
      const y = Math.random() * SIZE
      const gray = 130 + Math.floor(Math.random() * 60)
      ctx.fillStyle = `rgb(${gray},${gray},${gray})`
      ctx.fillRect(x, y, 2, 2)
    }
  }

  private drawConcrete(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = '#9a9a9a'
    ctx.fillRect(0, 0, SIZE, SIZE)
    for (let i = 0; i < 1500; i++) {
      const x = Math.random() * SIZE
      const y = Math.random() * SIZE
      const v = 140 + Math.floor((Math.sin(x * 0.1) + Math.cos(y * 0.13)) * 15)
      ctx.fillStyle = `rgb(${v},${v},${v})`
      ctx.fillRect(x, y, Math.random() * 6 + 2, Math.random() * 6 + 2)
    }
  }
}
