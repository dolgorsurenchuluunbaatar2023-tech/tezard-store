export function Stepper({ steps, current, label }: { steps: string[]; current: number; label: string }) {
  return (
    <div className="stepper" aria-label={label}>
      {steps.map((s, i) => (
        <span key={s} className={i < current ? 'done' : undefined} aria-current={i === current ? 'step' : undefined}>{s}</span>
      ))}
    </div>
  )
}
