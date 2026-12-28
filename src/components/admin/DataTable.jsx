// src/components/admin/DataTable.jsx
"use client";

export default function DataTable({
  columns,
  data,
  emptyMessage = "Aucune donnée",
  mobileCardRender, // 👈 optionnel : fonction (row) => JSX pour le rendu mobile
}) {
  if (!data || data.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">
        {emptyMessage}
      </div>
    );
  }

  return (
    <>
      {/* 🖥️ DESKTOP : tableau classique */}
      <div className="hidden overflow-x-auto rounded-xl border border-slate-200 bg-white md:block">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500"
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white">
            {data.map((row, i) => (
              <tr key={i} className="hover:bg-slate-50">
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className="whitespace-nowrap px-6 py-4 text-sm text-slate-900"
                  >
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 📱 MOBILE : cartes empilées */}
      <div className="space-y-3 md:hidden">
        {data.map((row, i) => (
          <div
            key={i}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            {mobileCardRender ? (
              mobileCardRender(row)
            ) : (
              // Rendu par défaut : toutes les colonnes en lignes clé/valeur
              <div className="space-y-2">
                {columns.map((col) => (
                  <div key={col.key} className="flex justify-between gap-3 text-sm">
                    <span className="font-medium text-slate-500">{col.label}</span>
                    <span className="text-right text-slate-900">
                      {col.render ? col.render(row) : row[col.key]}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}