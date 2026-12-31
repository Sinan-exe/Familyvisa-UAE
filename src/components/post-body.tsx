import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

/** An article written in Markdown. HTML inside it is shown as text, never run. */
export function PostBody({ children }: { children: string }) {
  return (
    <div className="post-body">
      <Markdown
        remarkPlugins={[remarkGfm]}
        components={{
          // The article's title is the page's only main heading.
          h1: "h2",
          // eslint-disable-next-line @next/next/no-img-element -- its size isn't known
          img: ({ src, alt }) => <img src={src} alt={alt ?? ""} loading="lazy" />,
          table: ({ children: rows }) => (
            <div className="overflow-x-auto">
              <table>{rows}</table>
            </div>
          ),
        }}
      >
        {children}
      </Markdown>
    </div>
  );
}
