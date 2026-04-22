import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchObjectInfo, downloadObject, updateObject } from '../api/client.js'
import { formatSize, formatDate } from '../utils/format.js'
import { getFileIcon } from '../utils/fileType.js'

export function ObjectDetailPanel({ objectKey, onClose, onToast, onUpdated }) {
  const [replacing, setReplacing] = useState(false)

  const { data: info, isLoading } = useQuery({
    queryKey: ['info', objectKey],
    queryFn: () => fetchObjectInfo(objectKey),
    enabled: !!objectKey,
  })

  async function handleReplace(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setReplacing(true)
    try {
      await updateObject(objectKey, file)
      onToast('File replaced successfully')
      onUpdated()
    } catch (err) {
      onToast(err.message, 'error')
    } finally {
      setReplacing(false)
    }
  }

  async function handleDownload() {
    try {
      await downloadObject(objectKey)
    } catch (err) {
      onToast(err.message, 'error')
    }
  }

  function copyKey() {
    navigator.clipboard.writeText(objectKey)
    onToast('Key copied to clipboard')
  }

  if (!objectKey) return null

  return (
    <div className="fixed inset-y-0 right-0 w-80 bg-white border-l border-[#dde3f0] shadow-2xl z-30 flex flex-col">
      <div className="flex items-center justify-between px-5 py-4 border-b border-[#dde3f0]">
        <h3 className="text-sm font-semibold text-[#1e293b]">Object Details</h3>
        <button onClick={onClose} className="text-[#94a3b8] hover:text-[#1e293b] text-xl leading-none">×</button>
      </div>

      <div className="flex-1 overflow-auto p-5 space-y-5">
        <div className="flex items-start gap-3">
          <span className="text-3xl">{getFileIcon(objectKey)}</span>
          <div className="min-w-0">
            <p className="text-sm font-medium text-[#1e293b] break-all">{objectKey.split('/').pop()}</p>
            <p className="text-xs text-[#94a3b8] break-all mt-0.5">{objectKey}</p>
          </div>
        </div>

        {isLoading ? (
          <p className="text-xs text-[#94a3b8] animate-pulse">Loading metadata…</p>
        ) : info ? (
          <dl className="space-y-3">
            {[
              ['Size', formatSize(info.size)],
              ['Modified', formatDate(info.lastModified)],
              ['Content-Type', info.contentType ?? '—'],
              ['ETag', info.etag ?? '—'],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-[10px] font-bold uppercase tracking-wider text-[#94a3b8]">{label}</dt>
                <dd className="text-xs text-[#1e293b] mt-0.5 break-all">{value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>

      <div className="p-5 border-t border-[#dde3f0] space-y-2">
        <button
          onClick={handleDownload}
          className="w-full px-4 py-2.5 text-sm font-medium text-white bg-[#4f46e5] rounded-lg hover:bg-[#4338ca] transition-colors"
        >
          Download
        </button>
        <label className={`w-full flex items-center justify-center px-4 py-2.5 text-sm font-medium border border-[#dde3f0] rounded-lg hover:bg-[#f0f4ff] transition-colors cursor-pointer ${replacing ? 'opacity-50 cursor-not-allowed' : ''}`}>
          {replacing ? 'Replacing…' : 'Replace File'}
          <input type="file" className="hidden" onChange={handleReplace} disabled={replacing} />
        </label>
        <button
          onClick={copyKey}
          className="w-full px-4 py-2.5 text-sm text-[#1e293b] border border-[#dde3f0] rounded-lg hover:bg-[#f0f4ff] transition-colors"
        >
          Copy Key
        </button>
      </div>
    </div>
  )
}
