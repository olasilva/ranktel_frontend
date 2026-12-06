import Accordion from '../components/Accordion.jsx';
import { STORE_FAQ } from '../storeInfo.js';

const items = STORE_FAQ.map(({ question, answer }) => ({ title: question, body: answer }));

export default function FAQ() {
  return (
    <main className="wrap min-h-[60vh] py-16 sm:py-24">
      <p className="eyebrow">Customer assistance</p>
      <h1 className="display mt-3 text-4xl sm:text-6xl">Questions &amp; answers</h1>
      <p className="mt-5 max-w-2xl text-sm leading-7 text-muted">Answers about sourcing, pickup, shipping, and order tracking. International checkout will reopen when destination shipping details are confirmed.</p>
      <div className="mt-10 max-w-3xl"><Accordion items={items} /></div>
    </main>
  );
}
