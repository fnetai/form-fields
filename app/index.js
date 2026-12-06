import React from "react";

import Form from '../src';

// A page to look at the fields with: open it with ?show=<name>.
const shows = {
  contact: { title: "How can we reach you?", input: { type: "contact", required: ["first", "email"] } },
  address: { title: "Where should we send it?", input: { type: "address", required: ["address", "city", "zip"] } },
  own: { title: "Book a table", input: { fields: [{ name: "guests", label: "Guests", type: "number", integer: true, min: 1, max: 10, required: true }, { name: "day", label: "Day", type: "date", required: true }, { name: "note", label: "Anything we should know?", wide: true }] } }
};

export default function App() {
  const name = new URLSearchParams(window.location.search).get("show") || "contact";
  const [answer, setAnswer] = React.useState();

  if (answer !== undefined) {
    return <Form key="sent" title="Thank you" description={JSON.stringify(answer)} input={{ fields: [] }} controls={[{ title: "Again", action: () => setAnswer(undefined) }]} />;
  }

  return <Form key={name} {...(shows[name] || shows.contact)} actionAnswer={setAnswer} />;
}
