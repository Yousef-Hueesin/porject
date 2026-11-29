
import { Poster } from "./Poster";

export function MovieRow({ show, onEdit, onOpen }) {
  const genres = (show.genres || []).join(", ");

  const summary = show.summary || "";

  const preview =
    summary.length > 140
      ? `${summary.slice(0, 140)}…`
      : summary;

  return (
    <tr>
      <td>
        <Poster
          src={show.poster}
          title={show.name}
        />
      </td>

      <td>
        <button
          type="button"
          className="title-button"
          onClick={() => onOpen(show)}
        >
          {show.name}
        </button>

        <p className="summary">
          {preview}
        </p>
      </td>

      <td className="year">
        {show.year}
      </td>

      <td>
        {genres || "—"}
      </td>

      <td className="rating">
        {show.ratingAverage ?? "—"}
      </td>

      <td>
        <button
          type="button"
          className="text-button"
          onClick={() => onEdit(show)}
        >
          Edit
        </button>
      </td>
    </tr>
  );
}
