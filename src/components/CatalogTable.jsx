
import { MovieRow } from "./MovieRow";
import { TableHead } from "./TableHead";

export function CatalogTable({ rows, onEdit, onOpen }) {
  return (
    <div className="table-wrap">
      <table>
        <TableHead />

        <tbody>
          {rows.map((show) => (
            <MovieRow
              key={show.id}
              show={show}
              onEdit={onEdit}
              onOpen={onOpen}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

