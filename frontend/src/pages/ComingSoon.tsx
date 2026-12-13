import { Card, EmptyState, PageHeader } from "../components/ui";

type Props = {
  title: string;
  description: string;
  emptyTitle: string;
  emptyDescription: string;
  columns?: string[];
};

/** Shared structure for feature pages whose data pipelines are not built yet. */
export function ComingSoon({ title, description, emptyTitle, emptyDescription, columns }: Props) {
  return (
    <>
      <PageHeader title={title} description={description} />
      {columns && (
        <Card className="mb-4">
          <div className="grid gap-3 md:grid-cols-[1fr_auto]">
            <input
              type="search"
              placeholder="Search by name, symbol or address"
              disabled
              aria-label="Search tokens"
              className="rounded-md border border-border bg-surface px-3 py-2 text-sm text-text placeholder:text-muted disabled:opacity-60"
            />
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filters">
              {["All", "New", "Trending", "Watchlist"].map((f) => (
                <button
                  key={f}
                  type="button"
                  disabled
                  className="rounded-md border border-border px-3 py-2 text-sm text-muted disabled:opacity-60"
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
        </Card>
      )}
      <Card>
        {columns ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-muted">
                <tr className="border-b border-border">
                  {columns.map((c) => (
                    <th key={c} className="px-3 py-2 font-medium whitespace-nowrap">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td colSpan={columns.length} className="px-3 py-10">
                    <EmptyState title={emptyTitle} description={emptyDescription} />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title={emptyTitle} description={emptyDescription} />
        )}
      </Card>
    </>
  );
}
