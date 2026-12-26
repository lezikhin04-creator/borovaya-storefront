import { Minus, Plus } from 'lucide-react';

export default function Quantity({ value, label, onStep }) {
  return (
    <div className="quantity" role="group" aria-label={label}>
      <button className="quantity__button" type="button" aria-label="Decrease quantity" disabled={value <= 1} onClick={() => onStep(-1)}>
        <Minus aria-hidden="true" />
      </button>
      <output className="quantity__value">{value}</output>
      <button className="quantity__button" type="button" aria-label="Increase quantity" onClick={() => onStep(1)}>
        <Plus aria-hidden="true" />
      </button>
    </div>
  );
}
