export type UnitMode = 'metric' | 'imperial'

export interface UnitConfig {
  mode: UnitMode
  gridSpacingMinor: number   // meters between minor grid lines
  gridSpacingMajor: number   // meters between major grid lines
  labelSuffix: string        // 'm' | 'ft'
  precision: number          // decimal places
}
