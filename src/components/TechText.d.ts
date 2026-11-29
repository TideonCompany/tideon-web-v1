// Prop types for TechText.jsx (React Bits, JS-CSS variant) so it can be used from .tsx files.
import type { CSSProperties } from 'react'

export interface TechTextProps {
  text?: string
  fontFamily?: string
  fontWeight?: number | string
  fontSize?: number
  letterSpacing?: number
  color?: string
  accentColor?: string
  align?: 'left' | 'center' | 'right'
  reach?: number
  softness?: number
  dashLength?: number
  dashGap?: number
  strokeWidth?: number
  lineStyle?: 'dashed' | 'solid'
  reveal?: 'letter' | 'area'
  specks?: number
  selection?: boolean
  labels?: boolean
  draggable?: boolean
  bounce?: number
  sweep?: boolean
  speed?: number
  clickKick?: boolean
  intro?: 'none' | 'type' | 'metrics' | 'assemble'
  introDuration?: number
  guides?: boolean
  className?: string
  style?: CSSProperties
}

declare const TechText: (props: TechTextProps) => JSX.Element
export default TechText
