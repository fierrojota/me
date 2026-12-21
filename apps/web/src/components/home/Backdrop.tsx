/**
 * Three soft colour layers behind a section. Decorative only: the layers are
 * empty spans, hidden from assistive tech, and CSS (pages/backdrop.css) decides
 * their colour, position and scroll parallax per section. Rendered as a
 * sibling before the section's content, painted behind it by z-index -1.
 */
export function Backdrop() {
  return (
    <div className="backdrop" aria-hidden="true">
      <span className="backdrop__layer" />
      <span className="backdrop__layer" />
      <span className="backdrop__layer" />
    </div>
  );
}
