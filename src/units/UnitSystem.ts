import type { UnitMode, UnitConfig } from '../types/units'

const FRACTIONS: Array<[number, string]> = [
  [0.875, '⅞'], [0.75, '¾'], [0.625, '⅝'],
  [0.5, '½'],   [0.375, '⅜'], [0.25, '¼'],
  [0.125, '⅛'], [0, '']
]

export class UnitSystem {
  private mode: UnitMode = 'metric'

  toggle(): void {
    this.mode = this.mode === 'metric' ? 'imperial' : 'metric'
  }

  get config(): UnitConfig {
    return this.mode === 'metric'
      ? { mode: 'metric', gridSpacingMinor: 0.1, gridSpacingMajor: 1.0, labelSuffix: 'm', precision: 2 }
      : { mode: 'imperial', gridSpacingMinor: 0.0254, gridSpacingMajor: 0.3048, labelSuffix: 'ft', precision: 0 }
  }

  // Full display: "2.40 m" or "7' 10½""
  format(meters: number): string {
    if (this.mode === 'metric') {
      return `${meters.toFixed(2)} m`
    }
    const totalInches = meters / 0.0254
    const feet = Math.floor(totalInches / 12)
    const remainInches = totalInches - feet * 12
    const wholeInches = Math.floor(remainInches)
    const frac = remainInches - wholeInches
    const fracStr = this.nearestFraction(frac)
    const inchPart = fracStr ? `${wholeInches}${fracStr}"` : `${wholeInches}"`
    return feet > 0 ? `${feet}' ${inchPart}` : inchPart
  }

  // Short display for labels: "2.4m" or "7'10""
  formatShort(meters: number): string {
    if (this.mode === 'metric') {
      return `${meters.toFixed(1)}m`
    }
    const totalInches = meters / 0.0254
    const feet = Math.floor(totalInches / 12)
    const inches = Math.round(totalInches - feet * 12)
    return feet > 0 ? `${feet}'${inches}"` : `${inches}"`
  }

  // Parse user input back to meters
  parse(input: string): number {
    const s = input.trim()
    if (this.mode === 'metric') {
      return parseFloat(s) || 0
    }
    // Try feet'inches" format
    const feetMatch = s.match(/^(\d+)'\s*(\d*(?:\.\d+)?)"?$/)
    if (feetMatch) {
      const ft = parseFloat(feetMatch[1] ?? '0')
      const inch = parseFloat(feetMatch[2] ?? '0')
      return (ft * 12 + inch) * 0.0254
    }
    // Try plain number as feet
    return (parseFloat(s) || 0) * 0.3048
  }

  get inputStep(): number {
    return this.mode === 'metric' ? 0.1 : 0.0254
  }

  get inputMin(): number {
    return this.mode === 'metric' ? 0.1 : 0.0254
  }

  private nearestFraction(frac: number): string {
    let best = ''
    let bestDist = Infinity
    for (const [val, str] of FRACTIONS) {
      const d = Math.abs(frac - val)
      if (d < bestDist) { bestDist = d; best = str }
    }
    return bestDist < 0.065 ? best : ''
  }
}
