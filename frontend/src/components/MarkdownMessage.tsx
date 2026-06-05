import ReactMarkdown from "react-markdown";

const mdClass = `prose prose-invert prose-sm max-w-none
  prose-p:my-1 prose-p:leading-relaxed
  prose-strong:text-white prose-strong:font-semibold
  prose-ul:my-1 prose-ul:pl-4
  prose-ol:my-1 prose-ol:pl-4
  prose-li:my-0.5
  prose-headings:text-gray-100 prose-headings:font-semibold prose-headings:mt-3 prose-headings:mb-1
  prose-code:text-brand-green prose-code:bg-black/30 prose-code:px-1 prose-code:rounded
  text-gray-100`;

interface Props {
  content: string;
  className?: string;
}

export function MarkdownMessage({ content, className = "" }: Props) {
  return (
    <div className={`${mdClass} ${className}`}>
      <ReactMarkdown>{content}</ReactMarkdown>
    </div>
  );
}
