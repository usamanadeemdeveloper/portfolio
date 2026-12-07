import type { Components } from "react-markdown";

export const chatMarkdownComponents: Components = {
  p: ({ children }) => (
    <p className="text-xs leading-relaxed text-white/90 mb-2 last:mb-0 break-words">
      {children}
    </p>
  ),
  ul: ({ children }) => (
    <ul className="list-disc pl-4 space-y-1 text-xs text-white/90 mb-2 last:mb-0">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="list-decimal pl-4 space-y-1 text-xs text-white/90 mb-2 last:mb-0">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="leading-relaxed break-words">{children}</li>,
  strong: ({ children }) => (
    <strong className="font-semibold text-white">{children}</strong>
  ),
  a: ({ href, children }) => (
    <a
      href={href}
      target={href?.startsWith("http") ? "_blank" : undefined}
      rel={href?.startsWith("http") ? "noopener noreferrer" : undefined}
      className="text-blue-400 underline underline-offset-2 hover:text-blue-300 break-words"
    >
      {children}
    </a>
  ),
  pre: ({ children }) => (
    <pre className="my-2 max-w-full overflow-x-auto rounded-xl border border-white/10 bg-black/40 p-2.5 font-mono text-[11px] leading-relaxed text-blue-200 whitespace-pre-wrap break-words">
      {children}
    </pre>
  ),
  code: ({ children }) => (
    <code className="rounded bg-white/10 px-1 py-0.5 font-mono text-[11px] text-blue-300 break-words whitespace-pre-wrap">
      {children}
    </code>
  ),
};
