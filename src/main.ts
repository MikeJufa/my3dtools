import './styles/main.css'
import './styles/toolbar.css'
import './styles/panels.css'
import './styles/overlays.css'
import { App } from './core/App'

const canvas = document.getElementById('main-canvas') as HTMLCanvasElement
if (!canvas) throw new Error('Canvas element not found')

new App(canvas)
