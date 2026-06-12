import type { ProjectData } from '../io/ProjectManager'

export class ProjectModal {
  private overlay: HTMLElement
  private box: HTMLElement
  private content: HTMLElement
  private closeBtn: HTMLElement

  constructor() {
    this.overlay  = document.getElementById('modal-overlay')!
    this.box      = document.getElementById('modal-box')!
    this.content  = document.getElementById('modal-content')!
    this.closeBtn = document.getElementById('modal-close')!
    this.closeBtn.addEventListener('click', () => this.close())
    this.overlay.addEventListener('click', e => { if (e.target === this.overlay) this.close() })
  }

  // ── Save dialog ──────────────────────────────────────────────────────────

  promptSave(currentName: string | null): Promise<string | null> {
    return new Promise(resolve => {
      this.content.innerHTML = `
        <h3 style="margin-bottom:14px;font-size:15px;font-weight:700;color:var(--text-primary)">儲存項目</h3>
        <div style="margin-bottom:14px">
          <label style="font-size:12px;color:var(--text-secondary);display:block;margin-bottom:6px">項目名稱</label>
          <input id="proj-name-input" type="text" value="${escapeHtml(currentName ?? '未命名項目')}"
            style="width:100%;padding:8px 10px;border:1px solid var(--border);border-radius:var(--radius);
                   background:var(--bg-surface);color:var(--text-primary);font-size:13px;outline:none;
                   font-family:var(--font)"
            autocomplete="off" spellcheck="false"/>
        </div>
        <div style="display:flex;gap:8px;justify-content:flex-end">
          <button id="proj-cancel" class="btn-secondary">取消</button>
          <button id="proj-confirm" class="btn-primary">儲存</button>
        </div>
      `
      this.show()
      const input = this.content.querySelector<HTMLInputElement>('#proj-name-input')!
      input.focus(); input.select()

      const confirm = () => { const v = input.value.trim(); this.close(); resolve(v || null) }
      const cancel  = () => { this.close(); resolve(null) }

      this.content.querySelector('#proj-confirm')!.addEventListener('click', confirm)
      this.content.querySelector('#proj-cancel')!.addEventListener('click', cancel)
      input.addEventListener('keydown', e => { if (e.key === 'Enter') confirm(); if (e.key === 'Escape') cancel() })
    })
  }

  // ── Open dialog ──────────────────────────────────────────────────────────

  promptOpen(
    projects: ProjectData[],
    onLoad: (p: ProjectData) => void,
    onDelete: (id: string) => void
  ): void {
    const renderList = () => {
      if (projects.length === 0) {
        this.content.innerHTML = `
          <h3 style="margin-bottom:14px;font-size:15px;font-weight:700;color:var(--text-primary)">開啟項目</h3>
          <p style="color:var(--text-secondary);font-size:12px;text-align:center;padding:24px 0">尚無已儲存的項目</p>
          <div style="display:flex;justify-content:flex-end">
            <button id="proj-close" class="btn-secondary">關閉</button>
          </div>
        `
        this.content.querySelector('#proj-close')!.addEventListener('click', () => this.close())
        return
      }

      const rows = projects.map(p => {
        const d = new Date(p.savedAt)
        const dateStr = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`
        const wallCount = p.walls.length
        const furnCount = p.furniture.length
        return `
          <div class="proj-row" data-id="${p.id}" style="display:flex;align-items:center;gap:10px;
            padding:10px;border:1px solid var(--border);border-radius:var(--radius);margin-bottom:6px;
            cursor:pointer;transition:background 0.12s;background:var(--bg-surface)"
            onmouseover="this.style.background='var(--bg-hover)'"
            onmouseout="this.style.background='var(--bg-surface)'">
            <div style="flex:1;min-width:0">
              <div style="font-size:13px;font-weight:600;color:var(--text-primary);
                white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escapeHtml(p.name)}</div>
              <div style="font-size:11px;color:var(--text-secondary);margin-top:2px">
                ${dateStr} · ${wallCount} 牆段 · ${furnCount} 傢俱
              </div>
            </div>
            <button class="btn-primary proj-load-btn" data-id="${p.id}"
              style="padding:5px 14px;font-size:12px;flex-shrink:0">開啟</button>
            <button class="btn-secondary proj-del-btn" data-id="${p.id}"
              style="padding:5px 10px;font-size:12px;flex-shrink:0;color:#e05555;border-color:#e05555">刪除</button>
          </div>
        `
      }).join('')

      this.content.innerHTML = `
        <h3 style="margin-bottom:12px;font-size:15px;font-weight:700;color:var(--text-primary)">開啟項目</h3>
        <div style="max-height:340px;overflow-y:auto;margin-bottom:12px">${rows}</div>
        <div style="display:flex;justify-content:flex-end">
          <button id="proj-close" class="btn-secondary">關閉</button>
        </div>
      `

      this.content.querySelector('#proj-close')!.addEventListener('click', () => this.close())

      this.content.querySelectorAll<HTMLButtonElement>('.proj-load-btn').forEach(btn => {
        btn.addEventListener('click', e => {
          e.stopPropagation()
          const id = btn.dataset['id']!
          const proj = projects.find(p => p.id === id)
          if (proj) { this.close(); onLoad(proj) }
        })
      })

      this.content.querySelectorAll<HTMLButtonElement>('.proj-del-btn').forEach(btn => {
        btn.addEventListener('click', e => {
          e.stopPropagation()
          const id = btn.dataset['id']!
          if (confirm('確定要刪除這個項目嗎？')) {
            onDelete(id)
            const idx = projects.findIndex(p => p.id === id)
            if (idx >= 0) projects.splice(idx, 1)
            renderList()
          }
        })
      })
    }

    renderList()
    this.show()
  }

  // ── New project confirm ──────────────────────────────────────────────────

  confirmNew(): Promise<boolean> {
    return new Promise(resolve => {
      this.content.innerHTML = `
        <h3 style="margin-bottom:10px;font-size:15px;font-weight:700;color:var(--text-primary)">新建項目</h3>
        <p style="font-size:13px;color:var(--text-secondary);margin-bottom:16px;line-height:1.5">
          目前的設計將被清除，確定要新建項目嗎？
        </p>
        <div style="display:flex;gap:8px;justify-content:flex-end">
          <button id="new-cancel" class="btn-secondary">取消</button>
          <button id="new-confirm" class="btn-primary">新建</button>
        </div>
      `
      this.show()
      this.content.querySelector('#new-confirm')!.addEventListener('click', () => { this.close(); resolve(true) })
      this.content.querySelector('#new-cancel')!.addEventListener('click', () => { this.close(); resolve(false) })
    })
  }

  private show(): void { this.overlay.classList.remove('hidden') }
  close(): void { this.overlay.classList.add('hidden') }
}

function escapeHtml(s: string): string {
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
}
