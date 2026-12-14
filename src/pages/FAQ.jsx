import Accordion from '../components/Accordion.jsx';
import Seo from '../components/Seo.jsx';
import { FAQ_SECTIONS, STATIC_ROUTES_BY_PATH } from '../seo/siteConfig.js';

export default function FAQ() {
  const routeMeta = STATIC_ROUTES_BY_PATH['/faq'];
  return (
    <main className="wrap min-h-[60vh] py-16 sm:py-24">
      <Seo
        title={routeMeta.title}
        description={routeMeta.description}
        path={routeMeta.path}
        image={routeMeta.image}
        imageAlt={routeMeta.imageAlt}
        jsonLd={routeMeta.getJsonLd()}
      />
      <p className="eyebrow">Customer assistance</p>
      <h1 className="display mt-3 text-4xl sm:text-6xl">Frequently Asked Questions</h1>
      <p className="mt-5 max-w-2xl text-sm leading-7 text-muted">Find answers about orders, delivery, returns, products, and our physical shops.</p>
      <div className="mt-10 max-w-3xl space-y-10">
        {FAQ_SECTIONS.map(({ id, heading, items }) => (
          <section key={id} id={id}>
            <h2 className="label mb-3 text-accent">{heading}</h2>
            <Accordion items={items.map(([title, body]) => ({ title, body }))} />
          </section>
        ))}
      </div>
    </main>
  );
}
