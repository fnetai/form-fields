import React from "react";
import Layout from "@fnet/react-layout-asya";
import { check, numberOf } from "@fnet/form-text";

/**
 * A question that is answered with several things at once: who you are, where you live.
 *
 * It is the frame (@fnet/react-layout-asya) with a few fields in it, each with its label.
 * What belongs together is asked together, on one screen. What is about the fields is under
 * `input`:
 *
 *   type      contact, address: fields the form brings with it; or none, with fields of one's own
 *   fields    the fields. For contact and address: the names of the ones to ask, in order.
 *             Otherwise each is { name, label, type, required, placeholder, wide, ... }
 *   required  for contact and address: the names of the fields that must be filled
 *   value     an object with what is in the fields to start with
 *   labels    other words for the labels, by the name of the field
 *   messages  the words to say, for another language
 *
 * The answer is an object: the name of each field with what was typed in it.
 */

// The fields the form brings: their label, the keyboard and what a browser offers to fill in.
const CONTACT = [
  { name: 'first', label: 'First name', autoComplete: 'given-name' },
  { name: 'last', label: 'Last name', autoComplete: 'family-name' },
  { name: 'email', label: 'Email', type: 'email' },
  { name: 'phone', label: 'Phone', type: 'tel' },
  { name: 'company', label: 'Company', autoComplete: 'organization', wide: true }
];

const ADDRESS = [
  { name: 'address', label: 'Address', autoComplete: 'address-line1', wide: true },
  { name: 'address2', label: 'Address line 2', autoComplete: 'address-line2', wide: true },
  { name: 'city', label: 'City', autoComplete: 'address-level2' },
  { name: 'state', label: 'State or region', autoComplete: 'address-level1' },
  { name: 'zip', label: 'Postal code', autoComplete: 'postal-code' },
  { name: 'country', label: 'Country', autoComplete: 'country-name' }
];

const KINDS = {
  text: {},
  email: { inputMode: 'email', autoComplete: 'email', autoCapitalize: 'none', spellCheck: false },
  url: { inputMode: 'url', autoComplete: 'url', autoCapitalize: 'none', spellCheck: false },
  tel: { inputMode: 'tel', autoComplete: 'tel' },
  number: { autoComplete: 'off' },
  date: {},
  password: { autoCapitalize: 'none', spellCheck: false }
};

const REQUIRED = 'Please fill this in.';

export default (props) => {
  const input = props.input || {};

  // The fields of this screen.
  const fields = React.useMemo(() => {
    const brought = input.type === 'contact' ? CONTACT : input.type === 'address' ? ADDRESS : null;
    const list = brought
      ? (Array.isArray(input.fields) ? input.fields.map(name => brought.find(field => field.name === name)).filter(Boolean) : brought)
          .map(field => ({ ...field, required: Array.isArray(input.required) && input.required.includes(field.name) }))
      : (Array.isArray(input.fields) ? input.fields : []).map(field => (typeof field === 'string' ? { name: field } : field)).filter(field => field && field.name);

    return list.map(field => ({
      ...field,
      label: input.labels?.[field.name] ?? field.label ?? field.name,
      type: Object.hasOwn(KINDS, field.type) ? field.type : 'text'
    }));
  }, [input.type, input.fields, input.required, input.labels]);

  const [values, setValues] = React.useState(() => Object.fromEntries(fields.map(field => {
    const start = input.value?.[field.name];
    return [field.name, start === undefined || start === null ? '' : String(start)];
  })));

  // What is wrong with which field, after an answer was refused.
  const [wrong, setWrong] = React.useState({});

  const id = React.useId();

  const set = (name, text) => {
    const next = { ...values, [name]: text };
    setValues(next);
    if (wrong[name]) setWrong({ ...wrong, [name]: undefined });
    input.onChange?.({ value: answerOf(next) });
  };

  // What was typed, as the answer: a number for a number field, nothing for an empty one.
  const answerOf = (texts) => Object.fromEntries(fields.map(field => {
    const text = (texts[field.name] ?? '').trim();
    return [field.name, text === '' ? undefined : (field.type === 'number' ? numberOf(text) : text)];
  }));

  // Every field is checked; the first that is wrong is said by the frame, and each wrong
  // field is marked.
  const validate = () => {
    const found = {};
    for (const field of fields) {
      const text = (values[field.name] ?? '').trim();
      if (text === '') {
        if (field.required === true) found[field.name] = input.messages?.required || REQUIRED;
        continue;
      }
      const said = check(text, { ...field, messages: { ...input.messages, ...field.messages } });
      if (said !== true) found[field.name] = said;
    }

    setWrong(found);
    const first = fields.find(field => found[field.name]);
    return first ? `${first.label}: ${found[first.name]}` : true;
  };

  const send = () => {
    const answer = answerOf(values);
    if (typeof props.actionAnswer === 'function') props.actionAnswer(answer);
    else props.actionClick?.();
  };

  return (
    <Layout
      {...props}
      // An object is always something to send; whether it may go is what validate says.
      answer={{ value: values, validate, hint: input.hint }}
      actionAnswer={send}
    >
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 14rem), 1fr))', gap: '1.25rem 1.5rem' }}>
        {fields.map(field => (
          <div key={field.name} style={field.wide ? { gridColumn: '1 / -1' } : undefined}>
            <label className="asya-label" htmlFor={`${id}-${field.name}`}>
              {field.label}{field.required === true ? ' *' : ''}
            </label>
            <input
              id={`${id}-${field.name}`}
              name={field.name}
              className="asya-field"
              type={field.type === 'number' ? 'text' : field.type}
              value={values[field.name] ?? ''}
              onChange={(event) => set(field.name, event.target.value)}
              placeholder={field.placeholder}
              required={field.required === true}
              aria-invalid={wrong[field.name] ? true : undefined}
              maxLength={field.maxLength}
              min={field.type === 'date' ? field.min : undefined}
              max={field.type === 'date' ? field.max : undefined}
              {...KINDS[field.type]}
              {...(field.type === 'number' ? { inputMode: field.integer === true ? 'numeric' : 'decimal' } : {})}
              {...(field.autoComplete ? { autoComplete: field.autoComplete } : {})}
            />
          </div>
        ))}
      </div>
    </Layout>
  );
};
