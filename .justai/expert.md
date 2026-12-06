---
tags:
  - form-fields
  - flownet
  - index
  - form
  - ux

summary: |
  The index for `@fnet/form-fields` (repo `fnetai/form-fields`): the Flownet form for a question
  answered with several fields on one screen: contact details, an address, or fields of one's
  own. It names the reference document, the tests and the demo page.

queries:
  # Questions
  - "What is the fnetai/form-fields repo?"
  - "Where is the documentation of @fnet/form-fields?"
  - "Which version of @fnet/form-fields do these documents describe?"

  # Noun/keyword phrases
  - "Index of @fnet/form-fields documents"
  - "fnetai/form-fields documents"

  # Imperative/task forms
  - "Find the document for a form with several fields"
---

# `@fnet/form-fields`

The Flownet form for a question that is answered with several things at once, on one
screen: contact details, an address, or fields of one's own. The answer is an object. It is
the frame of a screen (`@fnet/react-layout-asya`) with a few fields in it, checked the way
`@fnet/form-text` checks its one field.

The documents describe `@fnet/form-fields` 0.1.1, the first release, on
`@fnet/react-layout-asya` 0.2.3 and `@fnet/form-text` 0.2.13, built with the Flownet CLI
after 1.28.0.

## Documents

| Document | Holds |
| --- | --- |
| `expert/reference/form-fields.md` | the reference: the step in a flow and its result, every key of `input`, the fields the form brings, fields of one's own, what is said when a field is wrong, how the fields are placed, limits, symptoms |

## Sources

| Folder | Holds |
| --- | --- |
| `src/` | `index.js`: the form |
| `tests/` | `fields.test.mjs`: fields typed into in a DOM, and sent |
| `app/` | a demo page with three forms |
