import { useState, useMemo, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { fetchObjects, deleteObjects, downloadObject } from '../api/client.js'
import { ObjectTable } from '../components/ObjectTable.jsx'
import { UploadModal } from '../components/UploadModal.jsx'
import { ObjectDetailPanel } from '../components/ObjectDetailPanel.jsx'
import { getFileType } from '../utils/fileType.js'
import { totalSize } from '../utils/format.js'

export function ObjectsPage({ filter, onToast, onStats }) {
  const [search, setSearch] = useState('')
  const [showUpload, setShowUpload] = useState(false)
  const [selectedKeys, setSelectedKeys] = useState(new Set())
  const [detailKey, setDetailKey] = useState(null)

  const queryClient = useQueryClient()

  const { data: objects = [], isLoading, isError } = useQuery({
    queryKey: ['objects'],
    queryFn: () => fetchObjects(),
  })

  const deleteMutation = useMutation({
    mutationFn: deleteObjects,
    onSuccess: (_, keys) => {
      queryClient.invalidateQueries({ queryKey: ['objects'] })
      setSelectedKeys(new Set())
      onToast(`Deleted ${keys.length} object(s)`)
    },
    onError: (err) => onToast(err.message, 'error'),
  })

  const filtered = useMemo(() => {
    return objects
      .filter(o => filter === 'all' || getFileType(o.key) === filter)
      .filter(o => !search || o.key.toLowerCase().includes(search.toLowerCase()))
  }, [objects, filter, search])

  async function handleDownload(key) {
    try {
      await downloadObject(key)
    } catch (err) {
      onToast(err.message, 'error')
    }
  }

  function handleDelete(keys) {
    if (!window.confirm(`Delete ${keys.length} object(s)? This cannot be undone.`)) return
    deleteMutation.mutate(keys)
  }

  function toggleKey(key, checked) {
    setSelectedKeys(prev => {
      const next = new Set(prev)
      checked ? next.add(key) : next.delete(key)
      return next
    })
  }

  function selectAll(checked) {
    setSelectedKeys(checked ? new Set(filtered.map(o => o.key)) : new Set())
  }

  useEffect(() => {
    onStats?.({
      bucket: import.meta.env.VITE_BUCKET_NAME ?? 'R2 Bucket',
      count: objects.length,
      totalSize: totalSize(objects),
    })
  }, [objects, onStats])

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 px-6 py-4 border-b border-[#dde3f0] bg-white sticky top-0 z-10">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search objects…"
          className="flex-1 text-sm px-3 py-2 border border-[#dde3f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4f46e5]/30 text-[#1e293b] bg-[#f8fafc]"
        />
        {selectedKeys.size > 0 && (
          <button
            onClick={() => handleDelete(Array.from(selectedKeys))}
            className="px-4 py-2 text-sm font-medium text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
          >
            Delete {selectedKeys.size} selected
          </button>
        )}
        <button
          onClick={() => setShowUpload(true)}
          className="px-4 py-2 text-sm font-medium text-white bg-[#4f46e5] rounded-lg hover:bg-[#4338ca] transition-colors"
        >
          Upload
        </button>
      </div>

      <div className="px-6 py-2 border-b border-[#f1f5f9] bg-[#fafbff]">
        <span className="text-xs text-[#94a3b8]">
          {isLoading ? 'Loading…' : isError ? 'Failed to load objects' : `${filtered.length} of ${objects.length} objects`}
        </span>
      </div>

      <div className="flex-1 overflow-auto relative">
        <ObjectTable
          objects={filtered}
          onDownload={handleDownload}
          onDelete={handleDelete}
          onRowClick={o => setDetailKey(o.key)}
          selectedKeys={selectedKeys}
          onSelectKey={toggleKey}
          onSelectAll={selectAll}
        />
        {isLoading && (
          <div className="flex items-center justify-center py-20">
            <div className="w-6 h-6 border-2 border-[#4f46e5] border-t-transparent rounded-full animate-spin" />
          </div>
        )}
      </div>

      {showUpload && (
        <UploadModal
          onClose={() => setShowUpload(false)}
          onSuccess={() => queryClient.invalidateQueries({ queryKey: ['objects'] })}
        />
      )}

      {detailKey && (
        <ObjectDetailPanel
          objectKey={detailKey}
          onClose={() => setDetailKey(null)}
          onToast={onToast}
          onUpdated={() => queryClient.invalidateQueries({ queryKey: ['objects'] })}
        />
      )}
    </div>
  )
}
