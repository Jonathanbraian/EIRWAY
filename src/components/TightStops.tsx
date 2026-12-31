/** Renders a heading string with each full stop pulled closer to the preceding letter (see .stop). */
export function TightStops({ children }: { children: string }) {
  return (
    <>
      {children.split(".").map((part, i, parts) => (
        <span key={i}>
          {part}
          {i < parts.length - 1 && <span className="stop">.</span>}
        </span>
      ))}
    </>
  );
}
