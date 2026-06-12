import { MATERIAL_PRESETS } from '../../materials/presets'
import { TextureCache } from '../../materials/TextureCache'
import type { MaterialPreset, MaterialTarget } from '../../types/materials'

export class MaterialPanel {
  private activeTarget: MaterialTarget = 'wall'
  private textureCache = new TextureCache()
  onMaterialSelected: ((preset: MaterialPreset) => void) | null = null

  constructor(private container: HTMLElement) {
    this.render()
  }

  private render(): void {
    this.container.innerHTML = ''

    // Target tabs
    const tabs = document.createElement('div')
    tabs.className = 'material-target-tabs'
    const targets: { key: MaterialTarget; label: string }[] = [
      { key: 'wall', label: '牆' },
      { key: 'floor', label: '地板' },
      { key: 'furniture', label: '傢俱' },
    ]
    for (const t of targets) {
      const btn = document.createElement('button')
      btn.className = `mat-target-btn${t.key === this.activeTarget ? ' active' : ''}`
      btn.textContent = t.label
      btn.addEventListener('click', () => { this.activeTarget = t.key; this.render() })
      tabs.appendChild(btn)
    }
    this.container.appendChild(tabs)

    // Swatches
    const grid = document.createElement('div')
    grid.className = 'material-grid'
    const presets = MATERIAL_PRESETS.filter(p => p.targets.includes(this.activeTarget))

    for (const preset of presets) {
      const swatch = document.createElement('div')
      swatch.className = 'material-swatch'

      // Draw swatch preview
      const canvas = document.createElement('canvas')
      canvas.width = 56; canvas.height = 56
      const ctx = canvas.getContext('2d')!
      const hex = '#' + preset.color.toString(16).padStart(6, '0')
      ctx.fillStyle = hex
      ctx.fillRect(0, 0, 56, 56)

      if (preset.textureType) {
        const tex = this.textureCache.get(preset.textureType, preset.color)
        const img = tex.image as HTMLCanvasElement
        if (img) {
          try { ctx.drawImage(img, 0, 0, 56, 56) } catch {}
          // Tint with preset color
          ctx.fillStyle = hex + '55'
          ctx.fillRect(0, 0, 56, 56)
        }
      }

      swatch.appendChild(canvas)

      const name = document.createElement('div')
      name.className = 'material-name'
      name.textContent = preset.nameZh
      swatch.appendChild(name)

      swatch.title = preset.nameZh
      swatch.addEventListener('click', () => this.onMaterialSelected?.(preset))
      grid.appendChild(swatch)
    }
    this.container.appendChild(grid)
  }

  setTarget(target: MaterialTarget): void {
    this.activeTarget = target
    this.render()
  }
}
