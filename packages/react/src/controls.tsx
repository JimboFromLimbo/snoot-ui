/**
 * Native form controls. No state or effects, so they are server components and work inside a
 * plain <form> with no client JS. Pass value + onChange to control them as usual.
 */
import type {
  CSSProperties,
  FieldsetHTMLAttributes,
  InputHTMLAttributes,
  MeterHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
} from "react";
import { cx } from "./cx.js";

type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type">;
type ChoiceProps = InputProps & { label?: ReactNode };

/** Wraps the control and its text in one clickable .sn-choice label when `label` is given. */
function choice(input: ReactNode, label: ReactNode) {
  return label === undefined ? (
    input
  ) : (
    <label className="sn-choice">
      {input}
      {label}
    </label>
  );
}

/** Native checkbox. For the indeterminate state set `el.indeterminate` through a ref. */
export function Checkbox({ label, className, ...rest }: ChoiceProps) {
  return choice(
    <input type="checkbox" className={cx("sn-checkbox", className)} {...rest} />,
    label,
  );
}

/** Native radio. Group several with the same `name` inside a ChoiceGroup. */
export function Radio({ label, className, ...rest }: ChoiceProps) {
  return choice(<input type="radio" className={cx("sn-radio", className)} {...rest} />, label);
}

type ChoiceGroupProps = FieldsetHTMLAttributes<HTMLFieldSetElement> & { legend: ReactNode };

/** A fieldset of checkboxes, radios or switches with a visible legend. */
export function ChoiceGroup({ legend, className, children, ...rest }: ChoiceGroupProps) {
  return (
    <fieldset className={cx("sn-choice-group", className)} {...rest}>
      <legend>{legend}</legend>
      {children}
    </fieldset>
  );
}

/**
 * Native range input. The starting fill is rendered from the props, so it is right before any JS;
 * enhance() from @snootui/core keeps it in step as the user drags.
 */
export function Slider({ className, style, min = 0, max = 100, ...rest }: InputProps) {
  const raw = Number(rest.value ?? rest.defaultValue ?? (Number(min) + Number(max)) / 2);
  const span = Number(max) - Number(min);
  const pct = span > 0 ? ((raw - Number(min)) / span) * 100 : 0;
  return (
    <input
      type="range"
      className={cx("sn-slider", className)}
      min={min}
      max={max}
      style={{ "--value": pct, ...style } as CSSProperties}
      {...rest}
    />
  );
}

/** Native select. Customizable (base-select) picker where the browser supports it. */
export function Select({ className, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={cx("sn-select", className)} {...rest} />;
}

/** A value inside a known range. Colour follows low/high/optimum natively. */
export function Meter({ className, ...rest }: MeterHTMLAttributes<HTMLMeterElement>) {
  return <meter className={cx("sn-meter", className)} {...rest} />;
}
