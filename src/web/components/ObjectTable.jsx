import { useState } from 'react'
import { getFileIcon } from '../utils/fileType.js'
import { formatSize, formatDate } from '../utils/format.js'

export function ObjectTable({ objects, onDownload, onDelete, onRowClick, selectedKeys, onSelectKey, onSelectAll }) {
  const [sortKey, setSortKey] = useState('key')
  const [sortDir, setSortDir] = useState('asc')

  function toggleSort(col) {
    if (sortKey === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(col); setSortDir('asc') }
  }

  const sorted = [...objects].sort((a, b) => {
    let av = a[sortKey], bv = b[sortKey]
    if (sortKey === 'size') { av = av ?? 0; bv = bv ?? 0 }
    if (sortKey === 'lastModified') { av = av ? new Date(av) : 0; bv = bv ? new Date(bv) : 0 }
    if (av < bv) return sortDir === 'asc' ? -1 : 1
    if (av > bv) return sortDir === 'asc' ? 1 : -1
    return 0
  })

  const allSelected = objects.length > 0 && objects.every(o => selectedKeys.has(o.key))

  function SortIcon({ col }) {
    if (sortKey !== col) return <span className="ml-1 text-[#dde3f0]">↕</span>
    return <span className="ml-1">{sortDir === 'asc' ? '↑' : '↓'}</span>
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-[#f8fafc] border-b border-[#dde3f0]">
            <th className="w-10 px-4 py-3">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={e => onSelectAll(e.target.checked)}
                className="accent-[#4f46e5]"
              />
            </th>
            <th
              className="px-4 py-3 text-left text-xs font-semibold text-[#94a3b8] uppercase tracking-wider cursor-pointer select-none"
              onClick={() => toggleSort('key')}
            >
              Name <SortIcon col="key" />
            </th>
            <th
              className="px-4 py-3 text-left text-xs font-semibold text-[#94a3b8] uppercase tracking-wider cursor-pointer select-none w-28"
              onClick={() => toggleSort('size')}
            >
              Size <SortIcon col="size" />
            </th>
            <th
              className="px-4 py-3 text-left text-xs font-semibold text-[#94a3b8] uppercase tracking-wider cursor-pointer select-none w-32"
              onClick={() => toggleSort('lastModified')}
            >
              Modified <SortIcon col="lastModified" />
            </th>
            <th className="px-4 py-3 w-28" />
          </tr>
        </thead>
        <tbody>
          {sorted.map((obj, i) => (
            <tr
              key={obj.key}
              onClick={() => onRowClick(obj)}
              className={`border-b border-[#f1f5f9] cursor-pointer transition-colors hover:bg-[#f0f4ff] ${i % 2 === 1 ? 'bg-[#fafbff]' : 'bg-white'} ${selectedKeys.has(obj.key) ? 'bg-[#e0e7ff]/50' : ''}`}
            >
              <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                <input
                  type="checkbox"
                  checked={selectedKeys.has(obj.key)}
                  onChange={e => onSelectKey(obj.key, e.target.checked)}
                  className="accent-[#4f46e5]"
                />
              </td>
              <td className="px-4 py-3">
                <span className="flex items-center gap-2 text-sm text-[#1e293b] font-medium">
                  <span>{getFileIcon(obj.key)}</span>
                  <span className="truncate max-w-xs">{obj.key}</span>
                </span>
              </td>
              <td className="px-4 py-3 text-sm text-[#94a3b8]">{formatSize(obj.size)}</td>
              <td className="px-4 py-3 text-sm text-[#94a3b8]">{formatDate(obj.lastModified)}</td>
              <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                <div className="flex items-center gap-1.5 justify-end">
                  <button
                    onClick={() => onDownload(obj.key)}
                    title="Download"
                    className="p-1.5 rounded-md text-[#4f46e5] hover:bg-[#e0e7ff] transition-colors text-sm"
                  >
                    ↓
                  </button>
                  <button
                    onClick={() => onDelete([obj.key])}
                    title="Delete"
                    className="p-1.5 rounded-md text-red-500 hover:bg-red-50 transition-colors text-sm"
                  >
                    🗑
                  </button>
                </div>
              </td>
            </tr>
          ))}
          {objects.length === 0 && (
            <tr>
              <td colSpan={5} className="px-4 py-12 text-center text-sm text-[#94a3b8]">
                No objects found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
