import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { FaqSection } from "./faq-section";

const COMPONENTS: Components = {
  // The article's title is the page's only main heading.
  h1: "h2",
  // eslint-disable-next-line @next/next/no-img-element -- its size isn't known
  img: ({ src, alt }) => <img src={src} alt={alt ?? ""} loading="lazy" />,
  table: ({ children }) => (
    <div className="overflow-x-auto">
      <table>{children}</table>
    </div>
  ),
};

/** Pulls out the part under a "Frequently asked questions" heading, so it can have its own layout. */
function splitFaq(body: string) {
  const text = body.replace(/\r\n/g, "\n");
  const heading = /^##[ \t]+((?:frequently asked questions|faqs?)\b.*)$/im.exec(text);
  if (!heading) return { before: text };

  const rest = text.slice(heading.index + heading[0].length);
  const end = rest.search(/^##?[ \t]/m);
  const [intro, ...questions] = (end < 0 ? rest : rest.slice(0, end)).split(/^(?=###[ \t])/m);
  if (questions.length === 0) return { before: text };

  return {
    before: text.slice(0, heading.index),
    faq: {
      title: heading[1].trim(),
      intro: intro.trim(),
      items: questions.map((part) => {
        const [question, ...answer] = part.split("\n");
        return { question: question.replace(/^###[ \t]+|\*\*|`/g, "").trim(), answer: answer.join("\n") };
      }),
    },
    after: end < 0 ? "" : rest.slice(end),
  };
}

function Text({ children }: { children: string }) {
  return (
    <Markdown remarkPlugins={[remarkGfm]} components={COMPONENTS}>
      {children}
    </Markdown>
  );
}

function Prose({ children }: { children: string }) {
  if (!children.trim()) return null;
  return (
    <div className="px-5">
      <div className="post-body mx-auto max-w-[44rem]">
        <Text>{children}</Text>
      </div>
    </div>
  );
}

/** An article written in Markdown. HTML inside it is shown as text, never run. */
export function PostBody({ children }: { children: string }) {
  const { before, faq, after = "" } = splitFaq(children);

  return (
    <div className="space-y-16 sm:space-y-20">
      <Prose>{before}</Prose>
      {faq && (
        <FaqSection
          id="faq"
          title={faq.title}
          intro={
            faq.intro && (
              <div className="faq-answer mt-5 text-[1.0625rem] leading-relaxed text-pretty text-ink-soft">
                <Text>{faq.intro}</Text>
              </div>
            )
          }
          items={faq.items.map(({ question, answer }) => ({ question, answer: <Text>{answer}</Text> }))}
        />
      )}
      <Prose>{after}</Prose>
    </div>
  );
}
