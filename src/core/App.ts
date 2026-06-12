import * as THREE from 'three'
import { SceneManager } from './SceneManager'
import { CameraController } from './CameraController'
import { SelectionManager } from './SelectionManager'
import { WallTool } from '../tools/WallTool'
import { SelectTool } from '../tools/SelectTool'
import { FurniturePlaceTool } from '../tools/FurniturePlaceTool'
import { UnitSystem } from '../units/UnitSystem'
import { FurniturePanel } from '../ui/panels/FurniturePanel'
import { MaterialPanel } from '../ui/panels/MaterialPanel'
import { PropertiesPanel } from '../ui/panels/PropertiesPanel'
import { ScreenshotManager } from '../screenshot/ScreenshotManager'
import { MeasureLabel } from '../geometry/MeasureLabel'
import { MaterialManager } from '../materials/MaterialManager'
import { ViewBall } from '../ui/ViewBall'
import { buildWallMesh } from '../geometry/WallBuilder'
import { buildFloorMesh } from '../geometry/FloorBuilder'
import { getPreset, DEFAULT_FLOOR_PRESET_ID } from '../materials/presets'
import { FURNITURE_CATALOG } from '../furniture/catalog'
import { buildFurnitureGroup } from '../furniture/FurnitureFactory'
import { rotateWallToAngle } from '../tools/SelectTool'
import { ProjectManager } from '../io/ProjectManager'
import { ColladaExporter } from '../io/ColladaExporter'
import { ProjectModal } from '../ui/ProjectModal'
import type { RoomData } from '../types/geometry'
import type { PlacedFurniture } from '../types/furniture'
import type { MaterialTarget } from '../types/materials'

type ToolName = 'select' | 'wall' | 'furniture'

export class App {
  private sceneManager: SceneManager
  private camera: CameraController
  private selection: SelectionManager
  private units = new UnitSystem()
  private roomData: RoomData = {
    walls: [],
    floorMaterialPresetId: DEFAULT_FLOOR_PRESET_ID
  }
  private furniture: PlacedFurniture[] = []

  // Tools
  private wallTool: WallTool
  private selectTool: SelectTool
  private furniturePlaceTool: FurniturePlaceTool
  private activeTool: ToolName = 'select'

  // UI
  private furniturePanel!: FurniturePanel
  private materialPanel!: MaterialPanel
  private propertiesPanel!: PropertiesPanel
  private measureLabel: MeasureLabel
  private materialManager = new MaterialManager()
  private screenshotManager: ScreenshotManager
  private viewBall!: ViewBall
  private projectManager = new ProjectManager()
  private projectModal!: ProjectModal
  private currentProjectId: string | null = null
  private currentProjectName: string | null = null

  // DOM refs
  private toolBtns: Record<string, HTMLButtonElement> = {}
  private statusHint!: HTMLElement
  private statusCoord!: HTMLElement

  constructor(canvas: HTMLCanvasElement) {
    this.sceneManager = new SceneManager(canvas)
    this.camera = new CameraController(canvas)
    this.selection = new SelectionManager(this.sceneManager, this.camera)
    this.measureLabel = new MeasureLabel(document.body)

    this.wallTool = new WallTool(this.roomData, this.sceneManager, this.camera, this.units)
    this.selectTool = new SelectTool(this.sceneManager, this.camera, this.selection, this.roomData, this.furniture)
    this.furniturePlaceTool = new FurniturePlaceTool(this.sceneManager, this.camera, this.units)

    this.screenshotManager = new ScreenshotManager(
      this.sceneManager,
      () => this.sceneManager.render(this.camera.activeCamera)
    )

    this.wireTools()
    this.buildUI()
    this.bindEvents()
    this.setTool('select')
    this.handleResize()
    this.viewBall = new ViewBall(document.getElementById('canvas-container')!, this.camera)
    this.projectModal = new ProjectModal()

    requestAnimationFrame(this.loop.bind(this))
  }

  private wireTools(): void {
    this.wallTool.onWallCreated = (wall) => {
      this.propertiesPanel?.update(null)
    }
    this.wallTool.onWallEdited = (wall) => {
      const preset = getPreset(wall.materialPresetId)
      const group = this.sceneManager.getWallMesh(wall.id)
      if (group) {
        while (group.children.length) group.remove(group.children[0]!)
        buildWallMesh(wall, preset).children.forEach(c => group.add(c))
      }
    }
    this.wallTool.onStatusUpdate = (hint, coord) => {
      if (this.statusHint) this.statusHint.textContent = hint
      if (this.statusCoord && coord !== undefined) this.statusCoord.textContent = coord
    }
    this.selectTool.onStatusUpdate = (msg) => {
      if (this.statusHint) this.statusHint.textContent = msg
    }
    this.selectTool.onWallRotated = (wall) => {
      const preset = getPreset(wall.materialPresetId)
      this.sceneManager.removeWallMesh(wall.id)
      this.sceneManager.addWallMesh(wall.id, buildWallMesh(wall, preset))
      const floorPreset = getPreset(this.roomData.floorMaterialPresetId)
      this.sceneManager.setFloorMesh(buildFloorMesh(this.roomData.walls, floorPreset))
      this.propertiesPanel?.refreshRotation(this.selection.getSelected())
      this.selection.refreshGizmo()
    }
    this.selectTool.onFurnitureRotated = (item) => {
      this.propertiesPanel?.refreshRotation(this.selection.getSelected())
    }
    this.selection.onSelectionChanged = (info) => {
      this.propertiesPanel?.update(info)
    }
    this.furniturePlaceTool.onFurniturePlaced = (item) => {
      this.furniture.push(item)
      this.sceneManager.addFurnitureMesh(item.instanceId, item.mesh)
    }
    this.furniturePlaceTool.onStatusUpdate = (msg) => {
      if (this.statusHint) this.statusHint.textContent = msg
    }
    this.furniturePlaceTool.onDeactivate = () => {
      this.furniturePanel?.clearActiveCard()
      this.setTool('select')
    }
  }

  private buildUI(): void {
    this.buildTopBar()
    this.buildToolbar()
    this.buildRightPanel()
    this.buildStatusBar()
  }

  private buildTopBar(): void {
    const bar = document.getElementById('top-bar')!
    bar.innerHTML = `
      <span class="top-bar-logo">⬡ My3DTools</span>
      <div class="view-toggle">
        <button id="view-3d" class="active">3D 視角</button>
        <button id="view-2d">2D 平面</button>
      </div>
      <div class="top-bar-spacer"></div>
      <button class="unit-toggle" id="unit-toggle">${this.units.config.labelSuffix === 'm' ? '公制 m' : '英制 ft'}</button>
      <button class="screenshot-btn" id="screenshot-btn">📸 截圖</button>
    `
    document.getElementById('view-3d')!.addEventListener('click', () => {
      this.camera.setMode('3d')
      document.getElementById('view-3d')!.classList.add('active')
      document.getElementById('view-2d')!.classList.remove('active')
    })
    document.getElementById('view-2d')!.addEventListener('click', () => {
      this.camera.setMode('2d')
      document.getElementById('view-2d')!.classList.add('active')
      document.getElementById('view-3d')!.classList.remove('active')
    })
    document.getElementById('unit-toggle')!.addEventListener('click', () => {
      this.units.toggle()
      const btn = document.getElementById('unit-toggle')!
      btn.textContent = this.units.config.mode === 'metric' ? '公制 m' : '英制 ft'
      this.sceneManager.updateGrid(this.units.config)
    })
    document.getElementById('screenshot-btn')!.addEventListener('click', () => {
      this.screenshotManager.capture(this.camera.activeCamera, this.roomData, this.furniture)
    })

    // Project buttons
    const projGroup = document.createElement('div')
    projGroup.className = 'view-preset-group'
    const projBtns: Array<{ label: string; action: () => void }> = [
      { label: '新建', action: () => this.handleNewProject() },
      { label: '開啟', action: () => this.handleOpenProject() },
      { label: '儲存', action: () => this.handleSaveProject() },
      { label: '匯出 .dae', action: () => this.handleExportDae() },
    ]
    for (const b of projBtns) {
      const btn = document.createElement('button')
      btn.className = 'view-preset-btn'
      btn.textContent = b.label
      btn.addEventListener('click', b.action)
      projGroup.appendChild(btn)
    }
    document.getElementById('top-bar')!.insertBefore(projGroup, document.getElementById('unit-toggle'))

    // Preset view buttons
    const views: Array<{ id: string; label: string; preset: import('./CameraController').PresetView }> = [
      { id: 'view-iso',   label: '等軸',  preset: 'isometric' },
      { id: 'view-top',   label: '俯視',  preset: 'top' },
      { id: 'view-front', label: '前視',  preset: 'front' },
      { id: 'view-right', label: '側視',  preset: 'right' },
    ]
    const bar2 = document.getElementById('top-bar')!
    const viewGroup = document.createElement('div')
    viewGroup.className = 'view-preset-group'
    for (const v of views) {
      const btn = document.createElement('button')
      btn.id = v.id
      btn.className = 'view-preset-btn'
      btn.textContent = v.label
      btn.addEventListener('click', () => {
        this.camera.setPresetView(v.preset)
        if (v.preset !== 'top') {
          document.getElementById('view-3d')!.classList.add('active')
          document.getElementById('view-2d')!.classList.remove('active')
        }
      })
      viewGroup.appendChild(btn)
    }
    bar2.appendChild(viewGroup)
  }

  private buildToolbar(): void {
    const bar = document.getElementById('toolbar')!
    const tools: Array<{ id: ToolName | 'delete'; icon: string; label: string; key: string }> = [
      { id: 'select',    icon: '↖',  label: '選取',  key: 'V' },
      { id: 'wall',      icon: '▣',  label: '牆體',  key: 'W' },
      { id: 'furniture', icon: '⬚',  label: '傢俱',  key: 'F' },
    ]
    bar.innerHTML = ''
    for (const t of tools) {
      const btn = document.createElement('button')
      btn.className = 'tool-btn'
      btn.id = `tool-${t.id}`
      btn.title = `${t.label} (${t.key})`
      btn.innerHTML = `<span>${t.icon}</span><span class="tool-label">${t.label}</span>`
      if (t.id !== 'delete') {
        btn.addEventListener('click', () => this.setTool(t.id as ToolName))
        this.toolBtns[t.id] = btn
      }
      bar.appendChild(btn)
    }
    const sep = document.createElement('div'); sep.className = 'tool-separator'
    bar.appendChild(sep)

    const delBtn = document.createElement('button')
    delBtn.className = 'tool-btn'
    delBtn.title = '刪除選取物件 (Delete)'
    delBtn.innerHTML = `<span>🗑</span><span class="tool-label">刪除</span>`
    delBtn.addEventListener('click', () => {
      const ev = new KeyboardEvent('keydown', { key: 'Delete' })
      this.selectTool.onKeyDown(ev)
    })
    bar.appendChild(delBtn)
  }

  private buildRightPanel(): void {
    // Tabs
    const tabs = document.getElementById('panel-tabs')!
    const tabDefs = [
      { id: 'furniture', label: '傢俱庫', target: 'panel-furniture' },
      { id: 'materials', label: '材質',   target: 'panel-materials' },
      { id: 'properties', label: '屬性',  target: 'panel-properties' },
    ]
    tabs.innerHTML = ''
    for (const t of tabDefs) {
      const btn = document.createElement('button')
      btn.className = `panel-tab${t.id === 'furniture' ? ' active' : ''}`
      btn.textContent = t.label
      btn.dataset['target'] = t.target
      btn.addEventListener('click', () => {
        tabs.querySelectorAll('.panel-tab').forEach(b => b.classList.remove('active'))
        btn.classList.add('active')
        document.querySelectorAll('.panel-page').forEach(p => p.classList.add('hidden'))
        document.getElementById(t.target)!.classList.remove('hidden')
      })
      tabs.appendChild(btn)
    }

    // Furniture panel
    const fp = document.getElementById('panel-furniture')!
    this.furniturePanel = new FurniturePanel(fp, tabs)
    this.furniturePanel.onFurnitureSelected = (entry) => {
      this.furniturePlaceTool.activate(entry)
      this.setTool('furniture')
    }

    // Material panel
    const mp = document.getElementById('panel-materials')!
    this.materialPanel = new MaterialPanel(mp)
    this.materialPanel.onMaterialSelected = (preset) => {
      const sel = this.selection.getSelected()
      if (sel?.type === 'wall') {
        const wall = this.roomData.walls.find(w => w.id === sel.id)
        if (wall) {
          wall.materialPresetId = preset.id
          const group = this.sceneManager.getWallMesh(wall.id)
          if (group) this.materialManager.applyPreset(group, preset)
        }
      } else if (sel?.type === 'furniture') {
        const item = this.furniture.find(f => f.instanceId === sel.id)
        if (item) {
          item.materialPresetId = preset.id
          this.materialManager.applyPreset(item.mesh, preset)
        }
      } else if (preset.targets.includes('floor')) {
        this.roomData.floorMaterialPresetId = preset.id
        const floorPreset = getPreset(this.roomData.floorMaterialPresetId)
        const mesh = buildFloorMesh(this.roomData.walls, floorPreset)
        this.sceneManager.setFloorMesh(mesh)
      }
    }

    // Properties panel
    const pp = document.getElementById('panel-properties')!
    this.propertiesPanel = new PropertiesPanel(pp, this.roomData, this.furniture, this.units)
    this.propertiesPanel.onWallChanged = (wall) => {
      const preset = getPreset(wall.materialPresetId)
      this.sceneManager.removeWallMesh(wall.id)
      this.sceneManager.addWallMesh(wall.id, buildWallMesh(wall, preset))
      const floorPreset = getPreset(this.roomData.floorMaterialPresetId)
      this.sceneManager.setFloorMesh(buildFloorMesh(this.roomData.walls, floorPreset))
    }
    this.propertiesPanel.onWallRotated = (wall, angleDeg) => {
      rotateWallToAngle(wall, angleDeg * Math.PI / 180)
      const preset = getPreset(wall.materialPresetId)
      this.sceneManager.removeWallMesh(wall.id)
      this.sceneManager.addWallMesh(wall.id, buildWallMesh(wall, preset))
      const floorPreset = getPreset(this.roomData.floorMaterialPresetId)
      this.sceneManager.setFloorMesh(buildFloorMesh(this.roomData.walls, floorPreset))
      this.selection.refreshGizmo()
    }
    this.propertiesPanel.onFurnitureChanged = (item) => {
      const entry = FURNITURE_CATALOG.find(e => e.id === item.catalogId)
      if (!entry) return
      const newGroup = buildFurnitureGroup(entry, item.dimensions)
      newGroup.position.set(item.position.x, item.position.y, item.position.z)
      newGroup.rotation.y = item.rotationY
      // Preserve instanceId so selection still works
      newGroup.userData['instanceId'] = item.instanceId
      newGroup.traverse(child => {
        if ((child as THREE.Mesh).isMesh) child.userData['instanceId'] = item.instanceId
      })
      this.sceneManager.removeFurnitureMesh(item.instanceId)
      this.sceneManager.addFurnitureMesh(item.instanceId, newGroup)
      item.mesh = newGroup
      const sel = this.selection.getSelected()
      if (sel?.id === item.instanceId) {
        sel.mesh = newGroup
        this.selection.refreshGizmo()
      }
    }
    this.propertiesPanel.onFurnitureRotated = (item, angleDeg) => {
      item.rotationY = angleDeg * Math.PI / 180
      item.mesh.rotation.y = item.rotationY
      this.selection.refreshGizmo()
    }
  }

  private buildStatusBar(): void {
    const bar = document.getElementById('status-bar')!
    bar.innerHTML = `
      <span class="status-hint" id="status-hint">點擊選取工具開始</span>
      <span class="status-coord" id="status-coord"></span>
      <span class="status-snap" id="status-snap">⊞ 格點吸附</span>
    `
    this.statusHint = document.getElementById('status-hint')!
    this.statusCoord = document.getElementById('status-coord')!
  }

  private setTool(name: ToolName): void {
    // Deactivate all
    this.wallTool.deactivate()
    this.selectTool.deactivate()
    if (name !== 'furniture') this.furniturePlaceTool.deactivate()

    this.activeTool = name
    Object.entries(this.toolBtns).forEach(([id, btn]) => {
      btn.classList.toggle('active', id === name)
    })

    if (name === 'select') this.selectTool.activate()
    else if (name === 'wall') this.wallTool.activate()
    // furniture tool is activated by clicking a card
  }

  private bindEvents(): void {
    const canvas = this.sceneManager.renderer.domElement
    canvas.addEventListener('pointerdown', this.onPointerDown.bind(this))
    canvas.addEventListener('pointermove', this.onPointerMove.bind(this))
    canvas.addEventListener('pointerup', this.onPointerUp.bind(this))
    window.addEventListener('keydown', this.onKeyDown.bind(this))
    window.addEventListener('resize', this.handleResize.bind(this))
  }

  private onPointerDown(e: PointerEvent): void {
    if (this.activeTool === 'wall') this.wallTool.onPointerDown(e)
    else if (this.activeTool === 'select') this.selectTool.onPointerDown(e)
    else if (this.activeTool === 'furniture') this.furniturePlaceTool.onPointerDown(e)
  }

  private onPointerMove(e: PointerEvent): void {
    if (this.activeTool === 'wall') this.wallTool.onPointerMove(e)
    else if (this.activeTool === 'select') this.selectTool.onPointerMove(e)
    else if (this.activeTool === 'furniture') this.furniturePlaceTool.onPointerMove(e)

    // Update cursor coords in status bar
    const world = this.camera.screenToWorld(e.clientX, e.clientY)
    if (world && this.statusCoord) {
      this.statusCoord.textContent = `X: ${this.units.formatShort(world.x)}  Z: ${this.units.formatShort(world.z)}`
    }
  }

  private onPointerUp(e: PointerEvent): void {
    if (this.activeTool === 'wall') this.wallTool.onPointerUp(e)
    else if (this.activeTool === 'select') this.selectTool.onPointerUp(e)
  }

  private onKeyDown(e: KeyboardEvent): void {
    if (e.target instanceof HTMLInputElement) return
    const key = e.key.toUpperCase()
    if (key === 'V') this.setTool('select')
    else if (key === 'W') this.setTool('wall')
    else if (key === 'F') {
      this.setTool('furniture')
      // Switch to furniture panel tab
      const tab = document.querySelector<HTMLButtonElement>('[data-target="panel-furniture"]')
      tab?.click()
    }

    if (this.activeTool === 'wall') this.wallTool.onKeyDown(e)
    else if (this.activeTool === 'select') this.selectTool.onKeyDown(e)
    else if (this.activeTool === 'furniture') this.furniturePlaceTool.onKeyDown(e)
  }

  private handleResize(): void {
    const container = document.getElementById('canvas-container')!
    const w = container.clientWidth
    const h = container.clientHeight
    this.sceneManager.resize(w, h)
    this.camera.resize(w, h)
  }

  // ── Project management ────────────────────────────────────────────────────

  private clearScene(): void {
    this.selection.clearSelection()
    this.setTool('select')
    for (const wall of [...this.roomData.walls]) {
      this.sceneManager.removeWallMesh(wall.id)
    }
    for (const item of [...this.furniture]) {
      this.sceneManager.removeFurnitureMesh(item.instanceId)
    }
    this.roomData.walls.length = 0
    this.furniture.length = 0
    this.sceneManager.setFloorMesh(null)
  }

  private async handleNewProject(): Promise<void> {
    const confirmed = await this.projectModal.confirmNew()
    if (!confirmed) return
    this.clearScene()
    this.currentProjectId = null
    this.currentProjectName = null
    this.updateTitle()
  }

  private handleOpenProject(): void {
    const projects = this.projectManager.list()
    this.projectModal.promptOpen(
      projects,
      (data) => this.loadProject(data),
      (id) => this.projectManager.delete(id)
    )
  }

  private async handleSaveProject(): Promise<void> {
    const name = await this.projectModal.promptSave(this.currentProjectName)
    if (!name) return
    const saved = this.projectManager.save(name, this.roomData, this.furniture, this.currentProjectId ?? undefined)
    this.currentProjectId = saved.id
    this.currentProjectName = saved.name
    this.updateTitle()
    if (this.statusHint) this.statusHint.textContent = `項目「${saved.name}」已儲存`
  }

  private loadProject(data: import('../io/ProjectManager').ProjectData): void {
    this.clearScene()
    this.currentProjectId = data.id
    this.currentProjectName = data.name

    // Restore walls
    for (const wall of data.walls) {
      this.roomData.walls.push(wall)
      const preset = getPreset(wall.materialPresetId)
      this.sceneManager.addWallMesh(wall.id, buildWallMesh(wall, preset))
    }

    // Rebuild floor
    if (data.walls.length > 0) {
      this.roomData.floorMaterialPresetId = data.floorMaterialPresetId
      const fp = getPreset(data.floorMaterialPresetId)
      const fm = buildFloorMesh(data.walls, fp)
      if (fm) this.sceneManager.setFloorMesh(fm)
    }

    // Restore furniture
    for (const snap of data.furniture) {
      const entry = FURNITURE_CATALOG.find(e => e.id === snap.catalogId)
      if (!entry) continue
      const group = buildFurnitureGroup(entry, snap.dimensions)
      group.userData['instanceId'] = snap.instanceId
      group.traverse(c => { if ((c as THREE.Mesh).isMesh) c.userData['instanceId'] = snap.instanceId })
      group.position.set(snap.position.x, snap.position.y, snap.position.z)
      group.rotation.y = snap.rotationY
      const item: PlacedFurniture = {
        instanceId: snap.instanceId,
        catalogId: snap.catalogId,
        position: { ...snap.position },
        rotationY: snap.rotationY,
        dimensions: { ...snap.dimensions },
        materialPresetId: snap.materialPresetId,
        mesh: group
      }
      const snapPreset = getPreset(snap.materialPresetId)
      if (snap.materialPresetId !== entry.defaultMaterialPresetId && snapPreset) {
        this.materialManager.applyPreset(group, snapPreset)
      }
      this.furniture.push(item)
      this.sceneManager.addFurnitureMesh(snap.instanceId, group)
    }

    this.updateTitle()
    if (this.statusHint) this.statusHint.textContent = `已開啟項目「${data.name}」`
  }

  private handleExportDae(): void {
    const exp = new ColladaExporter()
    const objs: THREE.Object3D[] = []
    this.roomData.walls.forEach(w => {
      const m = this.sceneManager.getWallMesh(w.id)
      if (m) objs.push(m)
    })
    this.furniture.forEach(f => objs.push(f.mesh))
    if (this.sceneManager.floorMesh) objs.push(this.sceneManager.floorMesh)

    const dae = exp.export(objs)
    const blob = new Blob([dae], { type: 'model/vnd.collada+xml' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${this.currentProjectName ?? 'room'}.dae`
    a.click()
    URL.revokeObjectURL(url)
    if (this.statusHint) this.statusHint.textContent = `已匯出 ${a.download}`
  }

  private updateTitle(): void {
    const name = this.currentProjectName ?? '未命名項目'
    document.title = `${name} — My3DTools`
  }

  private loop(): void {
    this.camera.tick()
    this.viewBall?.update()
    this.selection.update()
    this.measureLabel.update(
      this.roomData.walls,
      this.camera.activeCamera,
      this.sceneManager.renderer.domElement,
      this.units
    )
    this.sceneManager.render(this.camera.activeCamera)
    requestAnimationFrame(this.loop.bind(this))
  }
}
