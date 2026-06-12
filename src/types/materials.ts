export type MaterialTarget = 'wall' | 'floor' | 'furniture'

export type TextureType =
  | 'brick'
  | 'wood-parquet'
  | 'wood-plank'
  | 'tile'
  | 'marble'
  | 'carpet'
  | 'concrete'

export interface MaterialPreset {
  id: string
  nameZh: string
  nameEn: string
  targets: MaterialTarget[]
  color: number         // hex
  roughness: number
  metalness: number
  textureType?: TextureType
  textureScale?: number // UV repeat factor
}
