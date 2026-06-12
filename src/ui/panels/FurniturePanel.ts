import * as THREE from 'three'
import { FURNITURE_CATALOG, CATEGORY_LABELS } from '../../furniture/catalog'
import { buildFurnitureGroup } from '../../furniture/FurnitureFactory'
import type { FurnitureCatalogEntry, FurnitureCategory } from '../../types/furniture'

type Category = FurnitureCategory | 'all'

export class FurniturePanel {
  private activeCategory: Category = 'all'
  private thumbnails = new Map<string, string>() // id → dataURL
  private activeCardId: string | null = null
  onFurnitureSelected: ((entry: FurnitureCatalogEntry) => void) | null = null

  constructor(private container: HTMLElement, private tabsContainer: HTMLElement) {
    this.generateThumbnails()
    this.render()
  }

  private generateThumbnails(): void {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(64, 64)
    renderer.setPixelRatio(1)
    renderer.setClearColor(0x2c2c34, 1)

    const scene = new THREE.Scene()
    scene.add(new THREE.AmbientLight(0xffffff, 0.8))
    const dir = new THREE.DirectionalLight(0xffffff, 1.0)
    dir.position.set(3, 5, 4)
    scene.add(dir)

    const camera = new THREE.PerspectiveCamera(45, 1, 0.01, 100)

    for (const entry of FURNITURE_CATALOG) {
      scene.clear()
      scene.add(new THREE.AmbientLight(0xffffff, 0.8))
      const dl = new THREE.DirectionalLight(0xffffff, 1.0)
      dl.position.set(3, 5, 4)
      scene.add(dl)

      const group = buildFurnitureGroup(entry, entry.defaultDimensions)
      scene.add(group)

      const box = new THREE.Box3().setFromObject(group)
      const center = box.getCenter(new THREE.Vector3())
      const size = box.getSize(new THREE.Vector3())
      const maxDim = Math.max(size.x, size.y, size.z)
      camera.position.set(center.x + maxDim * 1.2, center.y + maxDim * 0.9, center.z + maxDim * 1.5)
      camera.lookAt(center)
      camera.updateProjectionMatrix()

      renderer.render(scene, camera)
      this.thumbnails.set(entry.id, renderer.domElement.toDataURL())
    }

    renderer.dispose()
  }

  private render(): void {
    this.container.innerHTML = ''

    // Category pills
    const pills = document.createElement('div')
    pills.className = 'category-pills'
    const cats: Category[] = ['all', 'seating', 'tables', 'storage', 'beds', 'bathroom', 'lighting', 'restaurant']
    for (const cat of cats) {
      const btn = document.createElement('button')
      btn.className = `category-pill${cat === this.activeCategory ? ' active' : ''}`
      btn.textContent = CATEGORY_LABELS[cat] ?? cat
      btn.addEventListener('click', () => { this.activeCategory = cat; this.render() })
      pills.appendChild(btn)
    }
    this.container.appendChild(pills)

    // Furniture grid
    const grid = document.createElement('div')
    grid.className = 'furniture-grid'

    const items = this.activeCategory === 'all'
      ? FURNITURE_CATALOG
      : FURNITURE_CATALOG.filter(e => e.category === this.activeCategory)

    for (const entry of items) {
      const card = document.createElement('div')
      card.className = `furniture-card${entry.id === this.activeCardId ? ' active' : ''}`
      card.dataset['id'] = entry.id

      const thumb = document.createElement('canvas')
      thumb.width = 64; thumb.height = 64
      thumb.style.width = '100%'
      const thumbCtx = thumb.getContext('2d')!
      const img = new Image()
      img.onload = () => thumbCtx.drawImage(img, 0, 0, 64, 64)
      img.src = this.thumbnails.get(entry.id) ?? ''

      const name = document.createElement('div')
      name.className = 'furniture-card-name'
      name.textContent = entry.nameZh

      card.appendChild(thumb)
      card.appendChild(name)
      card.addEventListener('click', () => {
        this.activeCardId = entry.id
        this.render()
        this.onFurnitureSelected?.(entry)
      })
      grid.appendChild(card)
    }
    this.container.appendChild(grid)
  }

  clearActiveCard(): void {
    this.activeCardId = null
    // Update active state without full re-render
    this.container.querySelectorAll('.furniture-card').forEach(c => c.classList.remove('active'))
  }
}
