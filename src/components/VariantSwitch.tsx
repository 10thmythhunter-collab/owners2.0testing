import type { Variant } from '../variant'
import styles from './VariantSwitch.module.css'

const options: { id: Variant; label: string }[] = [
  { id: 'a', label: 'A' },
  { id: 'b', label: 'B · Glass' },
]

type Props = { value: Variant; onChange: (variant: Variant) => void }

/** Design review control beside the phone. Hidden on real phones. */
export function VariantSwitch({ value, onChange }: Props) {
  return (
    <div className={styles.switch} role="group" aria-label="Design option">
      {options.map(({ id, label }) => (
        <button key={id} type="button" aria-pressed={id === value} onClick={() => onChange(id)}>
          {label}
        </button>
      ))}
    </div>
  )
}
