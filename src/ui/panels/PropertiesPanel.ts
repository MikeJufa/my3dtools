import type { SelectionInfo } from '../../core/SelectionManager'
import type { WallSegment, RoomData } from '../../types/geometry'
import type { PlacedFurniture } from '../../types/furniture'
import type { UnitSystem } from '../../units/UnitSystem'

export class PropertiesPanel {
  onWallChanged: ((wall: WallSegment) => void) | null = null
  onFurnitureChanged: ((item: PlacedFurniture) => void) | null = null
  onWallRotated: ((wall: WallSegment, angleDeg: number) => void) | null = null
  onFurnitureRotated: ((item: PlacedFurniture, angleDeg: number) => void) | null = null

  constructor(
    private container: HTMLElement,
    private roomData: RoomData,
    private furniture: PlacedFurniture[],
    private units: UnitSystem
  ) {
    this.showEmpty()
  }

  update(sel: SelectionInfo | null): void {
    if (!sel) { this.showEmpty(); return }
    if (sel.type === 'wall') {
      const wall = this.roomData.walls.find(w => w.id === sel.id)
      if (wall) this.showWall(wall)
      else this.showEmpty()
    } else if (sel.type === 'furniture') {
      const item = this.furniture.find(f => f.instanceId === sel.id)
      if (item) this.showFurniture(item)
      else this.showEmpty()
    }
  }

  // Refresh the rotation field without rebuilding the entire panel
  refreshRotation(sel: SelectionInfo | null): void {
    if (!sel) return
    if (sel.type === 'wall') {
      const wall = this.roomData.walls.find(w => w.id === sel.id)
      if (!wall) return
      const inp = this.container.querySelector<HTMLInputElement>('#wall-angle')
      if (inp) inp.value = wallAngleDeg(wall).toFixed(1)
    } else if (sel.type === 'furniture') {
      const item = this.furniture.find(f => f.instanceId === sel.id)
      if (!item) return
      const inp = this.container.querySelector<HTMLInputElement>('#f-rot')
      if (inp) inp.value = String(Math.round(normDeg(item.rotationY * 180 / Math.PI)))
    }
  }

  private showEmpty(): void {
    this.container.innerHTML = `<div class="prop-no-selection">選取物件<br>查看屬性</div>`
  }

  private showWall(wall: WallSegment): void {
    const dx = wall.end.x - wall.start.x, dz = wall.end.z - wall.start.z
    const len = Math.sqrt(dx * dx + dz * dz)
    const suffix = this.units.config.labelSuffix
    const step = this.units.inputStep

    this.container.innerHTML = `
      <div class="prop-section">
        <div class="prop-section-title">牆體</div>
        <div class="prop-row">
          <span class="prop-label">長度</span>
          <span class="prop-input" style="background:none;border:none;color:var(--text-primary)">${this.units.format(len)}</span>
        </div>
        <div class="prop-row">
          <span class="prop-label">高度</span>
          <input class="prop-input" type="number" id="wall-height" value="${this.units.parse(this.units.format(wall.height)).toFixed(2)}" step="${step}" min="${step}">
          <span class="prop-unit">${suffix}</span>
        </div>
        <div class="prop-row">
          <span class="prop-label">厚度</span>
          <input class="prop-input" type="number" id="wall-thick" value="${this.units.parse(this.units.format(wall.thickness)).toFixed(2)}" step="${step}" min="${step}">
          <span class="prop-unit">${suffix}</span>
        </div>
        <div class="prop-row">
          <span class="prop-label">角度</span>
          <input class="prop-input" type="number" id="wall-angle" value="${wallAngleDeg(wall).toFixed(1)}" step="15" min="0" max="360">
          <span class="prop-unit">°</span>
        </div>
        <div class="prop-row">
          <span class="prop-label" style="color:var(--text-secondary);font-size:10px">R 鍵旋轉 15°</span>
        </div>
      </div>
    `

    const hInput = this.container.querySelector<HTMLInputElement>('#wall-height')
    const tInput = this.container.querySelector<HTMLInputElement>('#wall-thick')
    const aInput = this.container.querySelector<HTMLInputElement>('#wall-angle')

    hInput?.addEventListener('change', () => {
      const v = this.units.parse(hInput.value)
      if (v > 0) { wall.height = v; this.onWallChanged?.(wall) }
    })
    tInput?.addEventListener('change', () => {
      const v = this.units.parse(tInput.value)
      if (v > 0) { wall.thickness = v; this.onWallChanged?.(wall) }
    })
    aInput?.addEventListener('change', () => {
      const deg = parseFloat(aInput.value) || 0
      this.onWallRotated?.(wall, deg)
    })
  }

  private showFurniture(item: PlacedFurniture): void {
    const suffix = this.units.config.labelSuffix
    const step = this.units.inputStep
    const deg = Math.round(normDeg(item.rotationY * 180 / Math.PI))

    this.container.innerHTML = `
      <div class="prop-section">
        <div class="prop-section-title">傢俱</div>
        <div class="prop-row">
          <span class="prop-label">寬度</span>
          <input class="prop-input" type="number" id="f-w" value="${item.dimensions.width.toFixed(2)}" step="${step}" min="${step}">
          <span class="prop-unit">${suffix}</span>
        </div>
        <div class="prop-row">
          <span class="prop-label">深度</span>
          <input class="prop-input" type="number" id="f-d" value="${item.dimensions.depth.toFixed(2)}" step="${step}" min="${step}">
          <span class="prop-unit">${suffix}</span>
        </div>
        <div class="prop-row">
          <span class="prop-label">高度</span>
          <input class="prop-input" type="number" id="f-h" value="${item.dimensions.height.toFixed(2)}" step="${step}" min="${step}">
          <span class="prop-unit">${suffix}</span>
        </div>
        <div class="prop-row">
          <span class="prop-label">旋轉</span>
          <input class="prop-input" type="number" id="f-rot" value="${deg}" step="15" min="0" max="360">
          <span class="prop-unit">°</span>
        </div>
        <div class="prop-row">
          <span class="prop-label" style="color:var(--text-secondary);font-size:10px">R 鍵旋轉 90°</span>
        </div>
      </div>
    `

    const applyDims = () => {
      const w = parseFloat((this.container.querySelector<HTMLInputElement>('#f-w'))?.value ?? '0')
      const d = parseFloat((this.container.querySelector<HTMLInputElement>('#f-d'))?.value ?? '0')
      const h = parseFloat((this.container.querySelector<HTMLInputElement>('#f-h'))?.value ?? '0')
      if (w > 0 && d > 0 && h > 0) {
        item.dimensions = { width: w, depth: d, height: h }
        this.onFurnitureChanged?.(item)
      }
    }

    this.container.querySelectorAll<HTMLInputElement>('#f-w,#f-d,#f-h').forEach(inp => {
      inp.addEventListener('change', applyDims)
    })

    this.container.querySelector<HTMLInputElement>('#f-rot')?.addEventListener('change', (e) => {
      const deg2 = parseFloat((e.target as HTMLInputElement).value) || 0
      this.onFurnitureRotated?.(item, deg2)
    })
  }
}

function wallAngleDeg(wall: WallSegment): number {
  const a = Math.atan2(wall.end.z - wall.start.z, wall.end.x - wall.start.x)
  return normDeg(a * 180 / Math.PI)
}

function normDeg(deg: number): number {
  return ((deg % 360) + 360) % 360
}
