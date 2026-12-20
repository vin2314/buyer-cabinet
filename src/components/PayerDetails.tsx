import type { Payer } from '../types/order'
import { InfoIcon } from './Icons'

export function PayerDetails({ payer }: { payer: Payer }) {
  return (
    <section className="card card--payer payer">
      <div className="card__head">
        <h2 className="card__title">Плательщик</h2>
      </div>
      <div className="card__body">
        <p className="payer__name">{payer.name}</p>
        <dl className="payer__list">
          <dt>ИНН</dt>
          <dd className="num">{payer.inn}</dd>
          <dt>КПП</dt>
          <dd className="num">{payer.kpp}</dd>
          <dt>Адрес</dt>
          <dd>{payer.address}</dd>
          <dt>Email</dt>
          <dd>
            <a href={'mailto:' + payer.email}>{payer.email}</a>
          </dd>
        </dl>
        {payer.isFictional && (
          <p className="payer__note">
            <InfoIcon /> {payer.note}
          </p>
        )}
      </div>
    </section>
  )
}
