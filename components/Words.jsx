// Splits a heading into words, so each one can swing up from behind its own line (see Motion.jsx)
export default function Words({ as: Tag = 'h2', className = '', children }) {
  return (
    <Tag className={`words ${className}`}>
      {children.split(' ').flatMap((word, i) => [' ', <span key={i} className="word" style={{ '--i': i }}><span>{word}</span></span>])}
    </Tag>
  );
}
