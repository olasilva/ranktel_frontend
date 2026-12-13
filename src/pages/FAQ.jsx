import Accordion from '../components/Accordion.jsx';

const sections = [
  ['Orders and payment', [
    ['How do I place an order?', 'Choose your item, select your size and colour, add it to your cart and go to checkout. Enter your delivery details and pay. You will receive a confirmation by email or message.'],
    ['What payment methods do you accept?', 'Debit and credit cards, bank transfer and other options are shown at checkout. Online payments are processed securely.'],
    ['Can I change or cancel my order?', 'Yes, as long as it has not been shipped. Contact us as soon as possible on 0903 583 1193 or WhatsApp with your order number.'],
    ['Do you offer discounts?', 'Yes. Subscribe to our newsletter and follow us on Instagram and TikTok for promotions and new arrivals.'],
  ]],
  ['Shipping and delivery', [
    ['Where do you deliver?', 'We deliver within Abuja and to other states across Nigeria.'],
    ['How long does delivery take?', 'Within Abuja, delivery usually takes 1 to 3 working days. To other states, it usually takes 3 to 7 working days.'],
    ['How much does delivery cost?', 'Delivery fees depend on your location and are shown at checkout before you pay.'],
    ['How do I track my order?', 'Use the Track Order page and enter your order number, or message us on WhatsApp.'],
    ['Can I pick up my order from a shop?', 'Yes. Choose store pickup at checkout or tell us which shop is closest to you.'],
  ]],
  ['Returns and refunds', [
    ['Can I return or exchange an item?', 'Unworn items with their tags can be returned or exchanged within 7 days of delivery. See the Returns & Exchanges page for full details.'],
    ['How do I get a refund?', 'Contact us within the return window with your order number. Once we receive and inspect the item, we will process your refund under the Refund Policy.'],
    ['What if I receive a damaged or wrong item?', 'Contact us within 48 hours of delivery with photos. We will replace the item or refund you at no extra cost.'],
  ]],
  ['Products and sizing', [
    ['How do I know my size?', 'Visit our Size Guide for measurements. If you are between sizes, message us and we will help.'],
    ['Are the product photos accurate?', 'We do our best to show true colours and details. Colours may look slightly different depending on your screen.'],
    ['Are items restocked when sold out?', 'Some items are restocked. Message us or subscribe to our newsletter to be notified.'],
  ]],
  ['Our shops', [
    ['Do you have physical shops?', 'Yes. We have two shops: Peace Plaza in Orozo and Muneerat Plaza in Kurudu, Abuja.'],
    ['Do you sell in bulk or wholesale?', 'Yes. Contact us on WhatsApp with the items and quantities you need.'],
  ]],
];

export default function FAQ() {
  return (
    <main className="wrap min-h-[60vh] py-16 sm:py-24">
      <p className="eyebrow">Customer assistance</p>
      <h1 className="display mt-3 text-4xl sm:text-6xl">Frequently Asked Questions</h1>
      <p className="mt-5 max-w-2xl text-sm leading-7 text-muted">Find answers about orders, delivery, returns, products, and our physical shops.</p>
      <div className="mt-10 max-w-3xl space-y-10">
        {sections.map(([heading, items]) => (
          <section key={heading}>
            <h2 className="label mb-3 text-accent">{heading}</h2>
            <Accordion items={items.map(([title, body]) => ({ title, body }))} />
          </section>
        ))}
      </div>
    </main>
  );
}
