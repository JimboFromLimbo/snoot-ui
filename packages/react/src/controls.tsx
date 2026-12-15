/**
 * Native form controls. No state or effects, so they are server components and work inside a
 * plain <form> with no client JS. Pass value + onChange to control them as usual.
 */
import type {
  CSSProperties,
  FieldsetHTMLAttributes,
  HTMLAttributes,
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

type RatingProps = Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, "defaultValue"> & {
  /** Names the question, e.g. "Rate Corner Café". Visually hidden; screen readers read it. */
  legend: ReactNode;
  /** The radios' form name. */
  name: string;
  max?: number;
  /** Controlled score; pair with onChange on the fieldset. */
  value?: number;
  defaultValue?: number;
  /** Each star's accessible name. */
  starLabel?: (n: number) => string;
};

const starsLabel = (n: number) => `${n} star${n === 1 ? "" : "s"}`;

/** Star rating on native radios: arrow keys choose and the score posts with the form. */
export function Rating({
  legend,
  name,
  max = 5,
  value,
  defaultValue,
  starLabel = starsLabel,
  className,
  ...rest
}: RatingProps) {
  return (
    <fieldset className={cx("sn-rating", className)} {...rest}>
      <legend className="sn-visually-hidden">{legend}</legend>
      {Array.from({ length: max }, (_, i) => (
        <input
          key={i}
          type="radio"
          name={name}
          value={i + 1}
          aria-label={starLabel(i + 1)}
          {...(value === undefined
            ? { defaultChecked: defaultValue === i + 1 }
            : { checked: value === i + 1, readOnly: true })}
        />
      ))}
    </fieldset>
  );
}

type RatingDisplayProps = HTMLAttributes<HTMLSpanElement> & {
  value: number;
  max?: number;
  /** Accessible name. Defaults to "4.5 out of 5". */
  label?: string;
};

/** Read-only stars filled to a fractional score. */
export function RatingDisplay({
  value,
  max = 5,
  label,
  className,
  style,
  ...rest
}: RatingDisplayProps) {
  return (
    <span
      className={cx("sn-rating", className)}
      role="img"
      aria-label={label ?? `${value} out of ${max}`}
      style={
        { "--value": value, ...(max === 5 ? {} : { "--max": max }), ...style } as CSSProperties
      }
      {...rest}
    />
  );
}

type OtpInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "maxLength" | "pattern"> & {
  /** Number of characters. Sets maxlength, the digits pattern and the number of boxes. */
  length?: number;
};

/**
 * A one-time code drawn as boxes. One native input, so paste and SMS autofill just work.
 * Defaults to digits; pass inputMode="text" for letters too.
 */
export function OtpInput({ length = 6, className, style, ...rest }: OtpInputProps) {
  return (
    <input
      className={cx("sn-otp", className)}
      autoComplete="one-time-code"
      inputMode="numeric"
      maxLength={length}
      pattern={rest.inputMode === "text" ? undefined : `\\d{${length}}`}
      style={{ ...(length === 6 ? {} : { "--length": length }), ...style } as CSSProperties}
      {...rest}
    />
  );
}

type NumberFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  /** Names the stepper buttons: "Decrease"/"Increase" by default. */
  decreaseLabel?: string;
  increaseLabel?: string;
};

/**
 * A number input between stepper buttons. enhance() from @snootui/core wires the buttons; they
 * fire input and change, so onChange works as with typing. Put it in a <div className="sn-field">
 * with a <label htmlFor>, not a wrapping label (that would name the first button).
 */
export function NumberField({
  decreaseLabel = "Decrease",
  increaseLabel = "Increase",
  className,
  ...rest
}: NumberFieldProps) {
  return (
    <div className={cx("sn-input-group sn-number", className)}>
      <button type="button" data-step="-1" aria-label={decreaseLabel} tabIndex={-1}>
        −
      </button>
      <input type="number" {...rest} />
      <button type="button" data-step="1" aria-label={increaseLabel} tabIndex={-1}>
        +
      </button>
    </div>
  );
}

type FileDropProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "title"> & {
  /** The input's id; the file list's <output for> points at it. */
  id: string;
  title: ReactNode;
  hint?: ReactNode;
  /** List the chosen files under the zone (filled in by enhance()). Default true. */
  showFiles?: boolean;
};

/** A file input stretched over a drop zone: click and drop are native. */
export function FileDrop({ id, title, hint, showFiles = true, className, ...rest }: FileDropProps) {
  return (
    <div className={className}>
      <label className="sn-dropzone">
        <input type="file" id={id} aria-describedby={hint ? `${id}-hint` : undefined} {...rest} />
        <span className="sn-dropzone-title">{title}</span>
        {hint ? (
          <span className="sn-dropzone-hint" id={`${id}-hint`}>
            {hint}
          </span>
        ) : null}
      </label>
      {showFiles ? <output className="sn-dropzone-files" htmlFor={id} /> : null}
    </div>
  );
}
