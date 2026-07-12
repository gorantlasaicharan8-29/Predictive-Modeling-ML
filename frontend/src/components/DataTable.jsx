export default function DataTable({ columns = [], rows = [], maxHeight = '400px' }) {
  if (!columns.length) return null

  return (
    <div className="overflow-hidden rounded-xl border border-white/10">
      <div className="overflow-auto" style={{ maxHeight }}>
        <table className="data-table">
          <thead className="sticky top-0 z-10">
            <tr>
              {columns.map((col) => (
                <th key={col} className="whitespace-nowrap">{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i}>
                {columns.map((col) => (
                  <td key={col} className="whitespace-nowrap text-xs">
                    {row[col] === null || row[col] === undefined
                      ? <span className="text-red-400 italic">null</span>
                      : String(row[col])
                    }
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && (
          <div className="py-12 text-center text-slate-500 text-sm">No data to display</div>
        )}
      </div>
    </div>
  )
}
