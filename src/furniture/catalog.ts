import type { FurnitureCatalogEntry } from '../types/furniture'
import { buildSofa, buildArmchair, buildDiningChair, buildBarStool } from './builders/seating'
import { buildDiningTable, buildRoundTable, buildCoffeeTable, buildDesk, buildSideTable } from './builders/tables'
import { buildWardrobe, buildBookshelf, buildTVCabinet } from './builders/storage'
import { buildSingleBed, buildDoubleBed } from './builders/beds'
import { buildToilet, buildBathtub, buildSink } from './builders/bathroom'
import { buildFloorLamp, buildPendantLight } from './builders/lighting'
import {
  buildBarCounter, buildRestaurantRoundTable, buildBooth, buildBoothTable,
  buildCashierDesk, buildDisplayFridge, buildHostStand, buildPassCounter, buildPartitionScreen
} from './builders/restaurant'

export const FURNITURE_CATALOG: FurnitureCatalogEntry[] = [
  // ── Seating ──────────────────────────────────────────────────────────
  {
    id: 'sofa-3seat', nameZh: '三人沙發', nameEn: '3-Seat Sofa',
    category: 'seating',
    defaultDimensions: { width: 2.2, depth: 0.9, height: 0.85 },
    defaultMaterialPresetId: 'furn-grey-fabric',
    buildFn: buildSofa
  },
  {
    id: 'armchair', nameZh: '單椅', nameEn: 'Armchair',
    category: 'seating',
    defaultDimensions: { width: 0.85, depth: 0.82, height: 0.85 },
    defaultMaterialPresetId: 'furn-beige-fabric',
    buildFn: buildArmchair
  },
  {
    id: 'dining-chair', nameZh: '餐椅', nameEn: 'Dining Chair',
    category: 'seating',
    defaultDimensions: { width: 0.46, depth: 0.52, height: 0.9 },
    defaultMaterialPresetId: 'furn-wood-oak',
    buildFn: buildDiningChair
  },
  {
    id: 'bar-stool', nameZh: '吧台凳', nameEn: 'Bar Stool',
    category: 'seating',
    defaultDimensions: { width: 0.4, depth: 0.4, height: 0.75 },
    defaultMaterialPresetId: 'furn-chrome',
    buildFn: buildBarStool
  },

  // ── Tables ────────────────────────────────────────────────────────────
  {
    id: 'dining-table', nameZh: '餐桌', nameEn: 'Dining Table',
    category: 'tables',
    defaultDimensions: { width: 1.6, depth: 0.9, height: 0.75 },
    defaultMaterialPresetId: 'furn-wood-walnut',
    buildFn: buildDiningTable
  },
  {
    id: 'round-table', nameZh: '圓桌', nameEn: 'Round Table',
    category: 'tables',
    defaultDimensions: { width: 1.2, depth: 1.2, height: 0.75 },
    defaultMaterialPresetId: 'furn-wood-oak',
    buildFn: buildRoundTable
  },
  {
    id: 'coffee-table', nameZh: '咖啡桌', nameEn: 'Coffee Table',
    category: 'tables',
    defaultDimensions: { width: 1.2, depth: 0.6, height: 0.4 },
    defaultMaterialPresetId: 'furn-wood-walnut',
    buildFn: buildCoffeeTable
  },
  {
    id: 'desk', nameZh: '工作桌', nameEn: 'Desk',
    category: 'tables',
    defaultDimensions: { width: 1.4, depth: 0.7, height: 0.75 },
    defaultMaterialPresetId: 'furn-white',
    buildFn: buildDesk
  },
  {
    id: 'side-table', nameZh: '角几', nameEn: 'Side Table',
    category: 'tables',
    defaultDimensions: { width: 0.5, depth: 0.5, height: 0.55 },
    defaultMaterialPresetId: 'furn-wood-oak',
    buildFn: buildSideTable
  },

  // ── Storage ───────────────────────────────────────────────────────────
  {
    id: 'wardrobe', nameZh: '衣櫃', nameEn: 'Wardrobe',
    category: 'storage',
    defaultDimensions: { width: 1.8, depth: 0.6, height: 2.0 },
    defaultMaterialPresetId: 'furn-white',
    buildFn: buildWardrobe
  },
  {
    id: 'bookshelf', nameZh: '書架', nameEn: 'Bookshelf',
    category: 'storage',
    defaultDimensions: { width: 0.8, depth: 0.3, height: 1.8 },
    defaultMaterialPresetId: 'furn-wood-oak',
    buildFn: buildBookshelf
  },
  {
    id: 'tv-cabinet', nameZh: '電視櫃', nameEn: 'TV Cabinet',
    category: 'storage',
    defaultDimensions: { width: 1.8, depth: 0.45, height: 0.5 },
    defaultMaterialPresetId: 'furn-wood-walnut',
    buildFn: buildTVCabinet
  },

  // ── Beds ──────────────────────────────────────────────────────────────
  {
    id: 'single-bed', nameZh: '單人床', nameEn: 'Single Bed',
    category: 'beds',
    defaultDimensions: { width: 1.0, depth: 2.0, height: 0.5 },
    defaultMaterialPresetId: 'furn-beige-fabric',
    buildFn: buildSingleBed
  },
  {
    id: 'double-bed', nameZh: '雙人床', nameEn: 'Double Bed',
    category: 'beds',
    defaultDimensions: { width: 1.8, depth: 2.0, height: 0.55 },
    defaultMaterialPresetId: 'furn-beige-fabric',
    buildFn: buildDoubleBed
  },

  // ── Bathroom ──────────────────────────────────────────────────────────
  {
    id: 'toilet', nameZh: '馬桶', nameEn: 'Toilet',
    category: 'bathroom',
    defaultDimensions: { width: 0.38, depth: 0.68, height: 0.78 },
    defaultMaterialPresetId: 'furn-white',
    buildFn: buildToilet
  },
  {
    id: 'bathtub', nameZh: '浴缸', nameEn: 'Bathtub',
    category: 'bathroom',
    defaultDimensions: { width: 0.8, depth: 1.7, height: 0.55 },
    defaultMaterialPresetId: 'furn-white',
    buildFn: buildBathtub
  },
  {
    id: 'sink', nameZh: '洗手台', nameEn: 'Sink',
    category: 'bathroom',
    defaultDimensions: { width: 0.6, depth: 0.48, height: 0.85 },
    defaultMaterialPresetId: 'furn-white',
    buildFn: buildSink
  },

  // ── Lighting ──────────────────────────────────────────────────────────
  {
    id: 'floor-lamp', nameZh: '落地燈', nameEn: 'Floor Lamp',
    category: 'lighting',
    defaultDimensions: { width: 0.4, depth: 0.4, height: 1.6 },
    defaultMaterialPresetId: 'furn-chrome',
    buildFn: buildFloorLamp
  },
  {
    id: 'pendant-light', nameZh: '吊燈', nameEn: 'Pendant Light',
    category: 'lighting',
    defaultDimensions: { width: 0.5, depth: 0.5, height: 1.2 },
    defaultMaterialPresetId: 'furn-wood-oak',
    buildFn: buildPendantLight
  },

  // ── Restaurant ────────────────────────────────────────────────────────
  {
    id: 'bar-counter', nameZh: '餐廳吧台', nameEn: 'Bar Counter',
    category: 'restaurant',
    defaultDimensions: { width: 2.4, depth: 0.65, height: 1.05 },
    defaultMaterialPresetId: 'furn-wood-walnut',
    buildFn: buildBarCounter
  },
  {
    id: 'restaurant-round-table', nameZh: '圓形餐桌', nameEn: 'Restaurant Round Table',
    category: 'restaurant',
    defaultDimensions: { width: 1.2, depth: 1.2, height: 0.75 },
    defaultMaterialPresetId: 'furn-wood-walnut',
    buildFn: buildRestaurantRoundTable
  },
  {
    id: 'booth', nameZh: '卡座沙發', nameEn: 'Booth Banquette',
    category: 'restaurant',
    defaultDimensions: { width: 1.6, depth: 1.6, height: 1.0 },
    defaultMaterialPresetId: 'furn-leather',
    buildFn: buildBooth
  },
  {
    id: 'booth-table', nameZh: '卡座桌', nameEn: 'Booth Table',
    category: 'restaurant',
    defaultDimensions: { width: 0.9, depth: 0.6, height: 0.72 },
    defaultMaterialPresetId: 'furn-wood-walnut',
    buildFn: buildBoothTable
  },
  {
    id: 'cashier-desk', nameZh: '收銀台', nameEn: 'Cashier Desk',
    category: 'restaurant',
    defaultDimensions: { width: 1.2, depth: 0.55, height: 0.95 },
    defaultMaterialPresetId: 'furn-wood-walnut',
    buildFn: buildCashierDesk
  },
  {
    id: 'display-fridge', nameZh: '展示酒櫃', nameEn: 'Display Cabinet',
    category: 'restaurant',
    defaultDimensions: { width: 0.9, depth: 0.6, height: 1.8 },
    defaultMaterialPresetId: 'furn-black',
    buildFn: buildDisplayFridge
  },
  {
    id: 'host-stand', nameZh: '服務台', nameEn: 'Host Stand',
    category: 'restaurant',
    defaultDimensions: { width: 0.6, depth: 0.5, height: 1.1 },
    defaultMaterialPresetId: 'furn-wood-walnut',
    buildFn: buildHostStand
  },
  {
    id: 'pass-counter', nameZh: '出餐台', nameEn: 'Pass-through Counter',
    category: 'restaurant',
    defaultDimensions: { width: 2.0, depth: 0.6, height: 0.9 },
    defaultMaterialPresetId: 'furn-white',
    buildFn: buildPassCounter
  },
  {
    id: 'partition-screen', nameZh: '屏風隔板', nameEn: 'Partition Screen',
    category: 'restaurant',
    defaultDimensions: { width: 1.2, depth: 0.1, height: 1.8 },
    defaultMaterialPresetId: 'furn-wood-oak',
    buildFn: buildPartitionScreen
  },
]

export const CATEGORY_LABELS: Record<string, string> = {
  all: '全部',
  seating: '座椅',
  tables: '桌几',
  storage: '收納',
  beds: '臥室',
  bathroom: '衛浴',
  lighting: '燈具',
  restaurant: '餐廳',
}
