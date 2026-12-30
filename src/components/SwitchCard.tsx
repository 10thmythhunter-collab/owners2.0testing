import type { ReactNode } from 'react'
import styles from './SwitchCard.module.css'

type Props = {
  title: string
  note: ReactNode
} & (
  | { checked: boolean; onChange: (checked: boolean) => void; children?: never }
  | { checked?: never; onChange?: never; children: ReactNode }
)

/** Light card with a title, a short note and an iOS-style switch, or another one passed as `children`. */
export function SwitchCard({ title, note, checked, onChange, children }: Props) {
  return (
    <label className={styles.card}>
      <span>
        <strong>{title}</strong>
        <span>{note}</span>
      </span>
      {children ?? (
        <input
          type="checkbox"
          role="switch"
          checked={checked}
          onChange={(event) => onChange?.(event.target.checked)}
        />
      )}
    </label>
  )
}
