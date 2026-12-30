/** A row of choices where exactly one is on. */
export function Segmented<Id extends string>({
  legend,
  name,
  options,
  value,
  onChange,
}: {
  legend: string;
  name: string;
  options: readonly { id: Id; label: string }[];
  value: Id;
  onChange: (id: Id) => void;
}) {
  return (
    <fieldset className="grid w-fit auto-cols-fr grid-flow-col rounded-full bg-mist p-1">
      <legend className="sr-only">{legend}</legend>
      {options.map(({ id, label }) => (
        <label
          key={id}
          className="flex min-h-11 cursor-pointer items-center justify-center rounded-full px-5 text-center text-[0.9375rem] text-ink-soft transition-[background-color,color] duration-150 hover:text-ink has-checked:bg-white has-checked:font-medium has-checked:text-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-palm"
        >
          <input
            type="radio"
            name={name}
            value={id}
            checked={value === id}
            onChange={() => onChange(id)}
            className="sr-only"
          />
          <span className="inline-block first-letter:uppercase">{label}</span>
        </label>
      ))}
    </fieldset>
  );
}
