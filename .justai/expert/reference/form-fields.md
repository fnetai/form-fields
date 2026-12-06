---
tags:
  - form-fields
  - form
  - question
  - fields
  - contact
  - address
  - ux
  - typeform
  - flownet
  - reference

summary: |
  The reference for `@fnet/form-fields`: the Flownet form for a question that is answered
  with several things at once, on one screen: who you are (contact), where you live
  (address), or fields of one's own. The answer is an object. The document covers the step in
  a flow and its result, every key of `input`, the fields the form brings, fields of one's
  own with their kinds and checks, what is said when a field is wrong, how the fields are
  placed on a phone and a desk, the limits and the symptoms.

queries:
  # Questions
  - "How do I ask for several fields on one screen in a flow?"
  - "What is @fnet/form-fields?"
  - "How do I ask for contact details in a form?"
  - "How do I ask for an address in a form?"
  - "How do I ask for a first name and a last name together?"
  - "How do I make some fields of a form required?"
  - "What does a form with several fields give back to the flow?"
  - "How do I read one field of the answer of a form?"
  - "Which Typeform question types does form-fields cover?"

  # Noun/keyword phrases
  - "@fnet/form-fields"
  - "form: npm:@fnet/form-fields"
  - "contact info question"
  - "address question"
  - "input type contact address"
  - "input fields name label type required"
  - "answer object of a form"

  # Imperative/task forms
  - "Ask for a name and an email address on one screen"
  - "Ask for a postal address"
  - "Ask for a number and a day together"
  - "Rename the labels of the contact fields"

  # Symptoms
  - "Email: That does not look like an email address."
  - "First name: Please fill this in."
  - "the answer of the form is an object"
  - "a field is missing from the answer"
---

# `@fnet/form-fields`

The reference for `@fnet/form-fields` 0.1.1, the first release, on `@fnet/react-layout-asya`
0.2.3 and `@fnet/form-text` 0.2.13, built with the Flownet CLI after 1.28.0. Each statement
is a test in `tests/fields.test.mjs`, which types into the fields in a DOM.

## What it is for

One question on one screen is the rule, because a person answers one thing at a time. Some
things are one thing with several parts: a name and a family name, an address. Asking for
them on five screens is slower and feels like more. This form asks for them together: the
frame of a screen (`@fnet/react-layout-asya`) with a few fields in it, each with its label.

## In a flow

```yaml
main:
  steps:
    - who:
        form: npm:@fnet/form-fields
        props:
          title: How can we reach you?
          input:
            type: contact
            fields: [first, last, email]
            required: [first, email]
        result: who                    # { first: 'Ada', last: undefined, email: 'ada@example.com' }

    - greet:
        return: e::`Hello, ${v.who.first}!`
```

The person fills the fields and sends with the button or with Enter. The answer is an
object with the name of each field, as the result of the step (`result:`, from the Flownet
CLI after 1.28.0). A field that was left empty is `undefined` in it.

## `input`

| Key | Is |
| --- | --- |
| `type` | `contact` or `address`: fields the form brings. Left out: fields of one's own |
| `fields` | for `contact` and `address`: the names of the fields to ask, in that order (all of them when left out). Otherwise the fields themselves |
| `required` | for `contact` and `address`: the names of the fields that must be filled |
| `value` | an object with what is in the fields to start with |
| `labels` | other words for the labels, by the name of the field |
| `messages` | the words to say, by name (those of `@fnet/form-text`, and `required`) |
| `hint` | the words beside the button, or `false` for none |

## The fields the form brings

| `type` | Name | Label | Kind |
| --- | --- | --- | --- |
| `contact` | `first` | First name | text |
| | `last` | Last name | text |
| | `email` | Email | email |
| | `phone` | Phone | tel |
| | `company` | Company | text, the whole width |
| `address` | `address` | Address | text, the whole width |
| | `address2` | Address line 2 | text, the whole width |
| | `city` | City | text |
| | `state` | State or region | text |
| | `zip` | Postal code | text |
| | `country` | Country | text |

Each says to the browser what it is (`given-name`, `postal-code` ...), so a browser that
knows the person fills the fields in one tap.

These are the Contact Info and the Address of Typeform.

## Fields of one's own

```yaml
input:
  fields:
    - name: guests
      label: Guests
      type: number
      integer: true
      min: 1
      max: 10
      required: true
    - name: day
      label: Day
      type: date
    - name: note
      label: Anything we should know?
      wide: true
```

| Key of a field | Is |
| --- | --- |
| `name` | the key of the field in the answer |
| `label` | the words over the field; the name when left out |
| `type` | `text` (the default), `email`, `url`, `tel`, `number`, `date`, `password`: as in `@fnet/form-text`, with the same keyboard and the same check |
| `required` | `true`: it must be filled. The label gets a star |
| `placeholder` | the words shown while the field is empty |
| `wide` | `true`: the field takes the whole width |
| `min`, `max`, `integer`, `minLength`, `maxLength`, `pattern` | the checks of `@fnet/form-text` |
| `autoComplete` | what the browser may fill in |
| `messages` | words for this field only |

A field written as a text is a text field of that name. A number field gives a number.

## When a field is wrong

Sending checks every field. If one is wrong the answer is not sent:

- the frame says the first one, with its label: `Email: That does not look like an email
  address.`
- every wrong field is marked (`aria-invalid`, drawn with the warning colour under it);
- the mark of a field goes when it is typed in.

An empty field is checked only for `required`.

## How the fields are placed

The fields are in two columns where two fit (each at least 14rem wide) and in one column on
a phone. A field with `wide: true` takes the whole width in either. Looked at in Chrome:
one column at 390 wide, two at 768.

## Limits

- **One line each.** A field with lines, or a list to pick from, is another form
  (`@fnet/form-text` with `multiline`, `@fnet/form-choice`).
- **`country` is a text field**, not a list of countries.
- **No check across fields** (that the postal code fits the country).
- Not measured: a real phone, a browser filling the fields by itself, a screen reader.

## Symptoms

| Symptom | Cause | Do |
| --- | --- | --- |
| `<label>: Please fill this in.` | a required field is empty | fill it; or take it out of `required` |
| a field of `contact` is not shown | `fields` names the ones to show, and it is not among them; or its name is misspelled | add it: `first`, `last`, `email`, `phone`, `company` |
| a key of the answer is `undefined` | the field was left empty | make it `required`, or read it with a default |
| the result of the step is `undefined` | the flow was built with a CLI up to 1.28.0 | build with a later CLI |

## Looking at it

| Command | Does |
| --- | --- |
| `fnode build`, then `frun test` | `tests/fields.test.mjs` on the built package |
| `frun look` | serves the demo page; `?show=contact`, `address`, `own` |
