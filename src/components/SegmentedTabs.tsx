import styles from './SegmentedTabs.module.css'

type Props<Id extends string> = {
  tabs: { id: Id; label: string; icon: string }[]
  active: Id
  onChange: (id: Id) => void
}

export function SegmentedTabs<Id extends string>({ tabs, active, onChange }: Props<Id>) {
  return (
    <div className={styles.tabs}>
      {tabs.map(({ id, label, icon }) => (
        <button
          key={id}
          type="button"
          className={styles.tab}
          aria-pressed={id === active}
          onClick={() => onChange(id)}
        >
          <img src={icon} alt="" />
          {label}
        </button>
      ))}
    </div>
  )
}
