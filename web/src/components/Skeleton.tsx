/** Instant placeholder shapes shown while a page loads, so taps never feel frozen. */
const B = ({ c = "" }: { c?: string }) => <div className={`animate-pulse rounded-2xl bg-line/70 ${c}`} />;

function Cards({ n = 6 }: { n?: number }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="overflow-hidden rounded-[1.75rem] bg-white ring-1 ring-line">
          <B c="aspect-[4/3] !rounded-none" />
          <div className="space-y-2.5 p-4"><B c="h-5 w-3/4" /><B c="h-4 w-1/2" /><B c="h-4 w-2/3" /></div>
        </div>
      ))}
    </div>
  );
}

export function PageSkeleton({ kind = "grid" }: { kind?: "grid" | "search" | "detail" | "dashboard" | "admin" }) {
  if (kind === "admin") {
    return (
      <div aria-busy="true" aria-label="Loading">
        <B c="h-9 w-48" /><B c="mt-2 h-4 w-80 max-w-full" />
        <div className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-4">{[0, 1, 2, 3].map((i) => <B key={i} c="h-28 !rounded-[1.5rem]" />)}</div>
        <div className="mt-6 space-y-4">{[0, 1, 2].map((i) => <B key={i} c="h-48 !rounded-[1.5rem]" />)}</div>
      </div>
    );
  }
  return (
    <main aria-busy="true" aria-label="Loading" className="mx-auto max-w-7xl px-4 pb-28 pt-6 sm:px-6">
      {kind === "detail" ? (
        <>
          <B c="h-4 w-40" />
          <div className="mt-4 grid gap-2 sm:grid-cols-4 sm:grid-rows-2"><B c="aspect-[4/3] sm:col-span-2 sm:row-span-2 sm:aspect-auto sm:h-[420px] !rounded-[2rem]" /><B c="hidden sm:block" /><B c="hidden sm:block" /><B c="hidden sm:block" /><B c="hidden sm:block" /></div>
          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
            <div className="space-y-3"><B c="h-9 w-2/3" /><B c="h-4 w-1/2" /><div className="grid grid-cols-2 gap-3 pt-4 sm:grid-cols-4">{[0, 1, 2, 3].map((i) => <B key={i} c="h-20" />)}</div><B c="h-40" /></div>
            <B c="h-96 !rounded-[1.75rem]" />
          </div>
        </>
      ) : kind === "dashboard" ? (
        <>
          <B c="h-10 w-64" /><B c="mt-2 h-4 w-48" />
          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">{[0, 1, 2, 3].map((i) => <B key={i} c="h-24 !rounded-[1.5rem]" />)}</div>
          <div className="mt-6 flex gap-2">{[0, 1, 2, 3].map((i) => <B key={i} c="h-10 w-28 !rounded-full" />)}</div>
          <div className="mt-5 space-y-3">{[0, 1, 2].map((i) => <B key={i} c="h-28 !rounded-[1.5rem]" />)}</div>
        </>
      ) : (
        <>
          {kind === "search" ? <div className="flex gap-2">{[0, 1, 2, 3, 4].map((i) => <B key={i} c="h-10 w-28 shrink-0 !rounded-full" />)}</div> : <><B c="h-10 w-72 max-w-full" /><B c="mt-2 h-4 w-56" /></>}
          <div className="mt-6"><Cards /></div>
        </>
      )}
    </main>
  );
}
