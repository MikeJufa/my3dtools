import type * as THREE from 'three'
import type { SceneManager } from '../core/SceneManager'
import type { RoomData } from '../types/geometry'
import type { PlacedFurniture } from '../types/furniture'
import { generateAIPrompt } from './PromptGenerator'

export class ScreenshotManager {
  constructor(
    private sceneManager: SceneManager,
    private renderFn: () => void
  ) {}

  capture(
    camera: THREE.Camera,
    roomData: RoomData,
    furniture: PlacedFurniture[]
  ): void {
    // Hide UI-only objects
    this.sceneManager.setHandlesVisible(false)
    this.sceneManager.setGhostVisible(false)
    this.sceneManager.setGridVisible(false)

    // Render clean frame
    this.renderFn()

    // Capture
    const dataUrl = this.sceneManager.renderer.domElement.toDataURL('image/png')

    // Restore
    this.sceneManager.setHandlesVisible(true)
    this.sceneManager.setGridVisible(true)
    this.sceneManager.setGhostVisible(true)

    // Download
    const link = document.createElement('a')
    link.download = `room-design-${Date.now()}.png`
    link.href = dataUrl
    link.click()

    // Show AI prompt modal
    const prompt = generateAIPrompt(roomData, furniture)
    this.showModal(prompt)
  }

  private showModal(prompt: string): void {
    const overlay = document.getElementById('modal-overlay')!
    const content = document.getElementById('modal-content')!
    const closeBtn = document.getElementById('modal-close')!

    content.innerHTML = `
      <div class="ai-prompt-modal">
        <h3>📸 截圖已下載</h3>
        <p class="subtext">以下是建議的 AI 渲染提示詞，可複製後貼入 Midjourney / DALL-E / Stable Diffusion：</p>
        <div class="prompt-box" id="ai-prompt-text">${prompt}</div>
        <div class="modal-actions">
          <button class="btn-primary" id="copy-prompt-btn">複製提示詞</button>
          <button class="btn-secondary" id="close-modal-btn">關閉</button>
        </div>
      </div>
    `

    overlay.classList.remove('hidden')

    document.getElementById('copy-prompt-btn')!.addEventListener('click', async () => {
      await navigator.clipboard.writeText(prompt)
      const btn = document.getElementById('copy-prompt-btn')!
      btn.textContent = '✓ 已複製'
      setTimeout(() => { btn.textContent = '複製提示詞' }, 2000)
    })

    const close = () => overlay.classList.add('hidden')
    document.getElementById('close-modal-btn')!.addEventListener('click', close)
    closeBtn.addEventListener('click', close)
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close() })
  }
}
