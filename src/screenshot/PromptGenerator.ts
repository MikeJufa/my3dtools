import type { RoomData } from '../types/geometry'
import type { PlacedFurniture } from '../types/furniture'
import { FURNITURE_CATALOG } from '../furniture/catalog'
import { getPreset } from '../materials/presets'

export function generateAIPrompt(roomData: RoomData, furniture: PlacedFurniture[]): string {
  // Room size
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity
  for (const w of roomData.walls) {
    minX = Math.min(minX, w.start.x, w.end.x); maxX = Math.max(maxX, w.start.x, w.end.x)
    minZ = Math.min(minZ, w.start.z, w.end.z); maxZ = Math.max(maxZ, w.start.z, w.end.z)
  }
  const roomW = maxX - minX, roomD = maxZ - minZ
  const roomSize = (isFinite(roomW) && roomW > 0) ? `${roomW.toFixed(1)}x${roomD.toFixed(1)}m` : ''

  // Dominant wall material
  const wallPresetId = roomData.walls[0]?.materialPresetId ?? 'wall-white'
  const wallPreset = getPreset(wallPresetId)
  const wallDesc = wallPreset?.nameEn.toLowerCase() ?? 'white painted walls'

  // Floor material
  const floorPreset = getPreset(roomData.floorMaterialPresetId)
  const floorDesc = floorPreset?.nameEn.toLowerCase() ?? 'hardwood floors'

  // Furniture list
  const furnitureNames: string[] = []
  for (const item of furniture) {
    const entry = FURNITURE_CATALOG.find(e => e.id === item.catalogId)
    if (entry) furnitureNames.push(entry.nameEn.toLowerCase())
  }

  // Style inference
  const style = inferStyle(wallPresetId, roomData.floorMaterialPresetId)

  // Room type inference
  const categories = furniture.map(f => FURNITURE_CATALOG.find(e => e.id === f.catalogId)?.category ?? '')
  let roomType = 'interior space'
  if (categories.includes('beds')) roomType = 'bedroom'
  else if (categories.includes('bathroom')) roomType = 'bathroom'
  else if (categories.includes('restaurant')) roomType = 'restaurant interior'
  else if (categories.includes('seating') || categories.includes('tables')) roomType = 'living room'

  const furniturePart = furnitureNames.length > 0
    ? `featuring ${furnitureNames.slice(0, 5).join(', ')}${furnitureNames.length > 5 ? ` and more` : ''}`
    : ''

  const sizePart = roomSize ? `${roomSize} ` : ''

  return `photorealistic interior design rendering of a ${sizePart}${style} ${roomType}, ${wallDesc} walls, ${floorDesc} flooring${furniturePart ? ', ' + furniturePart : ''}, natural daylight from large windows, soft shadows, high-end architectural visualization, 8K resolution, wide angle lens, eye level perspective --ar 16:9 --v 6`
}

function inferStyle(wallPresetId: string, floorPresetId: string): string {
  if (wallPresetId.includes('brick') && floorPresetId.includes('dark')) return 'industrial'
  if (wallPresetId.includes('marble') || floorPresetId.includes('marble')) return 'modern luxury'
  if (wallPresetId.includes('concrete') || floorPresetId.includes('concrete')) return 'loft'
  if ((wallPresetId.includes('white') || wallPresetId.includes('cream')) && floorPresetId.includes('oak')) return 'Scandinavian'
  if (wallPresetId.includes('green') || wallPresetId.includes('navy')) return 'contemporary'
  if (wallPresetId.includes('wood')) return 'warm modern'
  return 'modern'
}
