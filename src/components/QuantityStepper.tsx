import { MinusIcon, PlusIcon } from './Icons';

interface Props {
  value: number;
  min?: number;
  max: number;
  onChange: (v: number) => void;
  /** Nome do item, usado nos rótulos acessíveis. */
  label: string;
  size?: 'sm' | 'md';
}

export function QuantityStepper({ value, min = 0, max, onChange, label, size = 'md' }: Props) {
  return (
    <div className={`stepper stepper--${size}`} role="group" aria-label={`Quantidade de ${label}`}>
      <button
        type="button"
        className="stepper__btn"
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label={`Diminuir ${label}`}
      >
        <MinusIcon width={16} height={16} />
      </button>
      <output className="stepper__value" aria-live="polite">
        {value}
      </output>
      <button
        type="button"
        className="stepper__btn"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label={`Aumentar ${label}`}
      >
        <PlusIcon width={16} height={16} />
      </button>
    </div>
  );
}
