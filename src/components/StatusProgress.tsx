import { STAGES } from '../data/demoStates'
import type { Stage } from '../types/order'
import { CheckIcon } from './Icons'

export function StatusProgress({ stage }: { stage: Stage }) {
  const currentIndex = STAGES.findIndex((s) => s.id === stage)

  return (
    <section className="card card--progress">
      <div className="card__head">
        <h2 className="card__title">Ход обработки</h2>
        <span className="card__aside">
          Этап {currentIndex + 1} из {STAGES.length}
        </span>
      </div>
      <ol className="steps">
        {STAGES.map((s, index) => {
          const state = index < currentIndex ? 'done' : index === currentIndex ? 'current' : 'upcoming'
          return (
            <li key={s.id} className={'step step--' + state} aria-current={state === 'current' ? 'step' : undefined}>
              <span className="step__marker">{state === 'done' ? <CheckIcon width={14} height={14} /> : index + 1}</span>
              <div className="step__body">
                <p className="step__title">{s.title}</p>
                <p className="step__hint">{s.hint}</p>
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
