import * as THREE from 'three'
import type { WallSegment } from '../types/geometry'
import type { UnitSystem } from '../units/UnitSystem'
import { worldToScreen } from './SnapHelper'

export class MeasureLabel {
  private svg: SVGElement

  constructor(container: HTMLElement) {
    const el = container.querySelector<SVGElement>('#measure-overlay')
    if (!el) throw new Error('Missing #measure-overlay SVG element')
    this.svg = el
  }

  update(walls: WallSegment[], camera: THREE.Camera, canvas: HTMLCanvasElement, units: UnitSystem): void {
    // Clear old labels
    while (this.svg.firstChild) this.svg.removeChild(this.svg.firstChild)

    for (const w of walls) {
      const dx = w.end.x - w.start.x, dz = w.end.z - w.start.z
      const len = Math.sqrt(dx * dx + dz * dz)
      if (len < 0.1) continue

      const mid = new THREE.Vector3(
        (w.start.x + w.end.x) / 2,
        w.height / 2,
        (w.start.z + w.end.z) / 2
      )
      const screen = worldToScreen(mid, camera, canvas)

      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text')
      text.setAttribute('x', String(screen.x))
      text.setAttribute('y', String(screen.y))
      text.setAttribute('class', 'measure-label')
      text.textContent = units.formatShort(len)
      this.svg.appendChild(text)
    }
  }

  clear(): void {
    while (this.svg.firstChild) this.svg.removeChild(this.svg.firstChild)
  }
}
