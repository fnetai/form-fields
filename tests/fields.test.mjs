// Run with: frun test   (after fnode build)
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { React, lib, draw, act } from './env.mjs';

const Form = lib.default;
const h = React.createElement;

const q = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const field = (name) => q(`input[name="${name}"]`);
const click = (element) => act(async () => { element.dispatchEvent(new window.MouseEvent('click', { bubbles: true })); });
const type = (name, text) => act(async () => {
  Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(field(name), text);
  field(name).dispatchEvent(new window.Event('input', { bubbles: true }));
});
const ok = () => click(q('.asya-button'));
const invalid = () => all('input[aria-invalid="true"]').map(element => element.name);

async function show(input, more = {}) {
  const answers = [];
  const screen = await draw(h(Form, { title: 'Q', input, actionAnswer: (value) => answers.push(value), ...more }));
  return { answers, screen };
}

test('contact: the fields the form brings, each with its label and what a browser may fill in', async () => {
  const { answers, screen } = await show({ type: 'contact' });

  assert.deepEqual(all('input').map(element => element.name), ['first', 'last', 'email', 'phone', 'company']);
  assert.deepEqual(all('label').map(element => element.textContent), ['First name', 'Last name', 'Email', 'Phone', 'Company']);
  assert.equal(q('label').htmlFor, field('first').id);
  assert.equal(field('first').getAttribute('autocomplete'), 'given-name');
  assert.equal(field('email').type, 'email');
  assert.equal(field('phone').getAttribute('inputmode'), 'tel');

  await type('first', 'Ada');
  await type('email', 'ada@example.com');
  await ok();
  assert.deepEqual(answers, [{ first: 'Ada', last: undefined, email: 'ada@example.com', phone: undefined, company: undefined }]);
  await screen.remove();
});

test('some of the fields, in an order of one\'s own, some of them required', async () => {
  const { answers, screen } = await show({ type: 'contact', fields: ['email', 'first'], required: ['email'], labels: { first: 'Name' } });

  assert.deepEqual(all('input').map(element => element.name), ['email', 'first']);
  assert.deepEqual(all('label').map(element => element.textContent), ['Email *', 'Name']);

  await ok();
  assert.equal(q('.asya-message').textContent, 'Email: Please fill this in.');
  assert.deepEqual(invalid(), ['email']);
  assert.deepEqual(answers, []);

  await type('email', 'ada');
  await ok();
  assert.equal(q('.asya-message').textContent, 'Email: That does not look like an email address.');

  await type('email', 'ada@example.com');
  assert.deepEqual(invalid(), [], 'a field that is typed in is no longer marked');
  await ok();
  assert.deepEqual(answers, [{ email: 'ada@example.com', first: undefined }]);
  await screen.remove();
});

test('address: its fields, and the lines that take the whole width', async () => {
  const { screen } = await show({ type: 'address' });
  assert.deepEqual(all('input').map(element => element.name), ['address', 'address2', 'city', 'state', 'zip', 'country']);
  assert.equal(field('zip').getAttribute('autocomplete'), 'postal-code');
  assert.equal(field('address').parentElement.style.gridColumn, '1 / -1');
  assert.equal(field('city').parentElement.style.gridColumn, '');
  await screen.remove();
});

test('fields of one\'s own: each with its kind, and a number comes as a number', async () => {
  const { answers, screen } = await show({
    fields: [
      { name: 'guests', label: 'Guests', type: 'number', integer: true, min: 1, max: 10, required: true },
      { name: 'day', label: 'Day', type: 'date', min: '2026-01-01' },
      'note'
    ]
  });

  assert.deepEqual(all('label').map(element => element.textContent), ['Guests *', 'Day', 'note']);
  assert.equal(field('guests').type, 'text');
  assert.equal(field('guests').getAttribute('inputmode'), 'numeric');
  assert.equal(field('day').type, 'date');

  await type('guests', '12');
  await type('day', '2025-06-01');
  await ok();
  assert.equal(q('.asya-message').textContent, 'Guests: Please enter 10 or less.', 'the first field that is wrong is said');
  assert.deepEqual(invalid(), ['guests', 'day'], 'every wrong field is marked');

  await type('guests', '4');
  await type('day', '2026-06-01');
  await type('note', '  by the window ');
  await ok();
  assert.deepEqual(answers, [{ guests: 4, day: '2026-06-01', note: 'by the window' }]);
  await screen.remove();
});

test('the value to start with, and the words in another language', async () => {
  const { answers, screen } = await show({
    type: 'contact', fields: ['first', 'email'], required: ['first'],
    value: { email: 'ada@example.com' },
    labels: { first: 'Ad', email: 'E-posta' },
    messages: { required: 'Lütfen doldurun.' }
  });
  assert.equal(field('email').value, 'ada@example.com');
  await ok();
  assert.equal(q('.asya-message').textContent, 'Ad: Lütfen doldurun.');
  assert.deepEqual(answers, []);
  await screen.remove();
});

test('Enter in a field sends, as the button does; onChange hears each change', async () => {
  const heard = [];
  const { answers, screen } = await show({ fields: ['a', 'b'], onChange: (change) => heard.push(change.value) });
  await type('a', 'x');
  await act(async () => { field('a').dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); });
  assert.deepEqual(heard, [{ a: 'x', b: undefined }]);
  assert.deepEqual(answers, [{ a: 'x', b: undefined }]);
  await screen.remove();
});

test('without actionAnswer sending says the step is done', async () => {
  const calls = [];
  const screen = await draw(h(Form, { title: 'Q', input: { fields: ['a'] }, actionClick: () => calls.push('done') }));
  await ok();
  assert.deepEqual(calls, ['done']);
  await screen.remove();
});
