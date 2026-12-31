import ReactMarkdown from "react-markdown";
import remarkBreaks from "remark-breaks";
import remarkGfm from "remark-gfm";

type ArticleBodyProps = {
  content: string;
  className?: string;
};

/**
 * 게시글 본문(마크다운).
 *
 * 공개 사이트와 관리자의 미리보기가 **같은 컴포넌트**를 쓴다. 예전에는 앱마다
 * 렌더러와 스타일이 따로라, 미리보기에서 본 모양과 실제 글이 달랐다. 모양은
 * `article.css` 한 곳에서만 고친다.
 */
export const ArticleBody = ({ content, className }: ArticleBodyProps) => (
  <div className={className ? `jds-article ${className}` : "jds-article"}>
    <ReactMarkdown
      remarkPlugins={[remarkGfm, remarkBreaks]}
      components={{
        a: ({ href, children, node: _node, ...props }) => {
          const external = href?.startsWith("http");
          return (
            <a
              href={href}
              target={external ? "_blank" : undefined}
              rel={external ? "noopener noreferrer" : undefined}
              {...props}
            >
              {children}
            </a>
          );
        },
      }}
    >
      {content}
    </ReactMarkdown>
  </div>
);
