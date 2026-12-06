# @fnet/form-fields

The Flownet form for a question that is answered with several things at once, on one
screen: contact details, an address, or fields of your own.

```yaml
- who:
    form: npm:@fnet/form-fields
    props:
      title: How can we reach you?
      input:
        type: contact
        fields: [first, last, email]
        required: [first, email]
    result: who              # { first: 'Ada', last: undefined, email: 'ada@example.com' }
```

- `type: contact` (first, last, email, phone, company) and `type: address` (address,
  address2, city, state, zip, country) bring their fields, each with what a browser may fill
  in. `fields` picks and orders them, `required` says which must be filled, `labels` renames.
- Fields of your own: `{ name, label, type, required, wide, ... }`, with the kinds and the
  checks of `@fnet/form-text` (email, url, tel, number, date).
- A wrong field is marked, and the first one is said with its label.
- Two columns where two fit, one on a phone.
- The answer is an object, the result of the step.

The reference:
[.justai/expert/reference/form-fields.md](https://github.com/fnetai/form-fields/blob/main/.justai/expert/reference/form-fields.md).
