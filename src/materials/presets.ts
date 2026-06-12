import type { MaterialPreset } from '../types/materials'

export const MATERIAL_PRESETS: MaterialPreset[] = [
  // ── Walls ──────────────────────────────────────────────────────────────
  { id: 'wall-white',       nameZh: '白色乳膠漆', nameEn: 'White Paint',     targets: ['wall'], color: 0xF5F5F0, roughness: 0.9, metalness: 0 },
  { id: 'wall-cream',       nameZh: '奶油色',     nameEn: 'Cream',           targets: ['wall'], color: 0xF2EBD9, roughness: 0.9, metalness: 0 },
  { id: 'wall-grey',        nameZh: '淺灰牆',     nameEn: 'Light Grey',      targets: ['wall'], color: 0xCDCDC8, roughness: 0.85, metalness: 0 },
  { id: 'wall-dark-grey',   nameZh: '深灰牆',     nameEn: 'Dark Grey',       targets: ['wall'], color: 0x666663, roughness: 0.85, metalness: 0 },
  { id: 'wall-brick-red',   nameZh: '紅磚',       nameEn: 'Red Brick',       targets: ['wall'], color: 0xB05C3B, roughness: 0.95, metalness: 0, textureType: 'brick', textureScale: 2 },
  { id: 'wall-brick-grey',  nameZh: '灰磚',       nameEn: 'Grey Brick',      targets: ['wall'], color: 0x888880, roughness: 0.95, metalness: 0, textureType: 'brick', textureScale: 2 },
  { id: 'wall-concrete',    nameZh: '清水泥',     nameEn: 'Concrete',        targets: ['wall'], color: 0x9E9E9E, roughness: 0.88, metalness: 0, textureType: 'concrete', textureScale: 1.5 },
  { id: 'wall-wood-panel',  nameZh: '木板牆',     nameEn: 'Wood Panel',      targets: ['wall'], color: 0xA0785A, roughness: 0.8,  metalness: 0, textureType: 'wood-plank', textureScale: 1.5 },
  { id: 'wall-green',       nameZh: '墨綠',       nameEn: 'Forest Green',    targets: ['wall'], color: 0x3D5A3E, roughness: 0.9, metalness: 0 },
  { id: 'wall-navy',        nameZh: '深藍',       nameEn: 'Navy Blue',       targets: ['wall'], color: 0x2C3E5D, roughness: 0.88, metalness: 0 },
  { id: 'wall-tile-white',  nameZh: '白磁磚',     nameEn: 'White Tile',      targets: ['wall'], color: 0xEFEFEF, roughness: 0.3, metalness: 0.05, textureType: 'tile', textureScale: 2 },
  { id: 'wall-marble',      nameZh: '大理石牆',   nameEn: 'Marble Wall',     targets: ['wall'], color: 0xE8E0D8, roughness: 0.15, metalness: 0.05, textureType: 'marble', textureScale: 1 },

  // ── Floors ─────────────────────────────────────────────────────────────
  { id: 'floor-parquet',    nameZh: '實木地板',   nameEn: 'Parquet',         targets: ['floor'], color: 0xC8A070, roughness: 0.7, metalness: 0, textureType: 'wood-parquet', textureScale: 2 },
  { id: 'floor-oak',        nameZh: '橡木地板',   nameEn: 'Oak Floor',       targets: ['floor'], color: 0xC8906A, roughness: 0.75, metalness: 0, textureType: 'wood-plank', textureScale: 2 },
  { id: 'floor-dark-wood',  nameZh: '深色木地板', nameEn: 'Dark Wood',       targets: ['floor'], color: 0x6A4830, roughness: 0.75, metalness: 0, textureType: 'wood-plank', textureScale: 2 },
  { id: 'floor-tile-grey',  nameZh: '灰色地磚',   nameEn: 'Grey Tile',       targets: ['floor'], color: 0xA0A09A, roughness: 0.4, metalness: 0.05, textureType: 'tile', textureScale: 1.5 },
  { id: 'floor-tile-white', nameZh: '白色地磚',   nameEn: 'White Tile',      targets: ['floor'], color: 0xEEEEE8, roughness: 0.35, metalness: 0.05, textureType: 'tile', textureScale: 1.5 },
  { id: 'floor-marble',     nameZh: '大理石地板', nameEn: 'Marble Floor',    targets: ['floor'], color: 0xE8E0D8, roughness: 0.12, metalness: 0.08, textureType: 'marble', textureScale: 1 },
  { id: 'floor-concrete',   nameZh: '水泥地',     nameEn: 'Concrete',        targets: ['floor'], color: 0x888888, roughness: 0.88, metalness: 0, textureType: 'concrete', textureScale: 1.5 },
  { id: 'floor-carpet-grey',nameZh: '灰色地毯',   nameEn: 'Grey Carpet',     targets: ['floor'], color: 0x909090, roughness: 1.0, metalness: 0, textureType: 'carpet', textureScale: 2 },
  { id: 'floor-carpet-beige',nameZh:'米色地毯',   nameEn: 'Beige Carpet',    targets: ['floor'], color: 0xC8B89A, roughness: 1.0, metalness: 0, textureType: 'carpet', textureScale: 2 },
  { id: 'floor-herringbone',nameZh: '人字拼地板', nameEn: 'Herringbone',     targets: ['floor'], color: 0xB89060, roughness: 0.7, metalness: 0, textureType: 'wood-parquet', textureScale: 1.5 },

  // ── Furniture ──────────────────────────────────────────────────────────
  { id: 'furn-wood-oak',    nameZh: '橡木色',     nameEn: 'Oak Wood',        targets: ['furniture'], color: 0xC8906A, roughness: 0.7, metalness: 0 },
  { id: 'furn-wood-walnut', nameZh: '胡桃木',     nameEn: 'Walnut',          targets: ['furniture'], color: 0x5A3820, roughness: 0.7, metalness: 0 },
  { id: 'furn-white',       nameZh: '純白',       nameEn: 'White',           targets: ['furniture', 'wall'], color: 0xF5F5F0, roughness: 0.6, metalness: 0.05 },
  { id: 'furn-black',       nameZh: '黑色',       nameEn: 'Black',           targets: ['furniture'], color: 0x1A1A1A, roughness: 0.65, metalness: 0.1 },
  { id: 'furn-grey-fabric', nameZh: '灰色布料',   nameEn: 'Grey Fabric',     targets: ['furniture'], color: 0x707070, roughness: 1.0, metalness: 0 },
  { id: 'furn-beige-fabric',nameZh: '米色布料',   nameEn: 'Beige Fabric',    targets: ['furniture'], color: 0xC8B090, roughness: 1.0, metalness: 0 },
  { id: 'furn-leather',     nameZh: '棕色皮革',   nameEn: 'Brown Leather',   targets: ['furniture'], color: 0x7A4830, roughness: 0.6, metalness: 0 },
  { id: 'furn-chrome',      nameZh: '金屬鉻',     nameEn: 'Chrome Metal',    targets: ['furniture'], color: 0xCCCCCC, roughness: 0.1, metalness: 0.95 },
]

export function getPreset(id: string): MaterialPreset | undefined {
  return MATERIAL_PRESETS.find(p => p.id === id)
}

export const DEFAULT_WALL_PRESET_ID = 'wall-white'
export const DEFAULT_FLOOR_PRESET_ID = 'floor-parquet'
export const DEFAULT_FURNITURE_PRESET_ID = 'furn-wood-oak'
