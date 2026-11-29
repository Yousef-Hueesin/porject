
export function Poster({ src, title = "Unknown" }) {
  if (!src) {
    return (
      <span className="poster poster-empty">
        {title.charAt(0)}
      </span>
    );
  }

  return (
    <img
      className="poster"
      src={src}
      alt={`${title} poster`}
    />
  );
}
