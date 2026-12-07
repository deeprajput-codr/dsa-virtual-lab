import { Fragment } from "react";
import { useViewMode } from "../../lib/viewMode";
import { Cells3D } from "./viz3d";

function LinkedListView2D({
  nodes,
  cursor,
  pending,
  doubly,
}: {
  nodes: number[];
  cursor: number | null;
  pending: number | null;
  doubly: boolean;
}) {
  const last = nodes.length - 1;
  const link = doubly ? "⇄" : "→";

  return (
    <div className="overflow-x-auto">
      {pending !== null && (
        <div className="mb-4 flex flex-col items-center">
          <span className="text-[11px] font-semibold text-primary">new node (not linked yet)</span>
          <div className="mt-1 flex h-14 w-14 items-center justify-center rounded-lg border-2 border-dashed border-primary bg-green-50 text-sm font-semibold text-primary">
            {pending}
          </div>
        </div>
      )}

      <div className="mx-auto flex w-max items-start gap-1 pb-2">
        {nodes.length === 0 && <p className="text-sm text-muted">head = NULL (empty list)</p>}

        {nodes.map((value, i) => {
          const active = cursor === i;
          const labels = [i === 0 ? "head" : "", i === last ? "tail" : ""].filter(Boolean).join(" / ");
          return (
            <Fragment key={i}>
              <div className="flex flex-col items-center">
                <span className="h-5 text-[11px] font-semibold text-primary">{labels}</span>
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-lg border-2 text-sm font-semibold transition-colors ${
                    active ? "border-primary bg-green-50 text-primary" : "border-border bg-background text-ink"
                  }`}
                >
                  {value}
                </div>
                <span className="mt-1 text-[11px] text-muted">[{i}]</span>
              </div>
              <div className="mt-5 flex h-14 w-7 items-center justify-center text-lg text-muted">
                {i < last ? link : "→"}
              </div>
            </Fragment>
          );
        })}

        {nodes.length > 0 && (
          <div className="mt-5 flex h-14 items-center text-sm font-semibold text-muted">NULL</div>
        )}
      </div>
    </div>
  );
}


export function LinkedListView(props: Parameters<typeof LinkedListView2D>[0]) {
  const mode = useViewMode();
  if (mode === "3d") return <Cells3D cells={props.nodes} highlight={props.cursor} />;
  return <LinkedListView2D {...props} />;
}
