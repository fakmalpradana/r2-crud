import { useState, useRef, useCallback } from 'react'
import { uploadFiles } from '../api/client.js'
import { formatSize } from '../utils/format.js'

export function UploadModal({ onClose, onSuccess }) {
  const [files, setFiles] = useState([])
  const [prefix, setPrefix] = useState('')
  const [progress, setProgress] = useState({})
  const [uploading, setUploading] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const fileRef = useRef()
  const folderRef = useRef()

  const addFiles = (newFiles) => {
    setFiles(prev => {
      const existing = new Set(prev.map(f => f.name + f.size))
      const unique = Array.from(newFiles).filter(f => !existing.has(f.name + f.size))
      return [...prev, ...unique]
    })
  }

  const onDrop = useCallback((e) => {
    e.preventDefault()
    setDragOver(false)
    addFiles(e.dataTransfer.files)
  }, [])

  async function handleUpload() {
    if (files.length === 0) return
    setUploading(true)
    const init = {}
    files.forEach(f => { init[f.name] = 0 })
    setProgress(init)
    try {
      await uploadFiles(files, prefix)
      const done = {}
      files.forEach(f => { done[f.name] = 100 })
      setProgress(done)
      setTimeout(() => { onSuccess(); onClose() }, 600)
    } catch (err) {
      alert(`Upload failed: ${err.message}`)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/30 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#dde3f0]">
          <h2 className="text-base font-semibold text-[#1e293b]">Upload Files</h2>
          <button onClick={onClose} className="text-[#94a3b8] hover:text-[#1e293b] text-xl leading-none">×</button>
        </div>

        <div className="p-6 space-y-4">
          <div
            onDrop={onDrop}
            onDragOver={e => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onClick={() => fileRef.current.click()}
            className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
              dragOver ? 'border-[#4f46e5] bg-[#e0e7ff]/40' : 'border-[#dde3f0] hover:border-[#4f46e5]/50 hover:bg-[#f0f4ff]'
            }`}
          >
            <p className="text-2xl mb-2">☁️</p>
            <p className="text-sm font-medium text-[#1e293b]">Drop files here or click to browse</p>
            <p className="text-xs text-[#94a3b8] mt-1">Max 500 MB per file</p>
          </div>

          <div className="flex gap-2">
            <input ref={fileRef} type="file" multiple className="hidden" onChange={e => addFiles(e.target.files)} />
            <input ref={folderRef} type="file" multiple webkitdirectory="" className="hidden" onChange={e => addFiles(e.target.files)} />
            <button
              onClick={() => folderRef.current.click()}
              className="text-xs px-3 py-1.5 border border-[#dde3f0] rounded-lg text-[#1e293b] hover:bg-[#f0f4ff] transition-colors"
            >
              📁 Select Folder
            </button>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#94a3b8] mb-1">Key prefix (optional)</label>
            <input
              value={prefix}
              onChange={e => setPrefix(e.target.value)}
              placeholder="e.g. images/2024/"
              className="w-full text-sm px-3 py-2 border border-[#dde3f0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4f46e5]/30 text-[#1e293b]"
            />
          </div>

          {files.length > 0 && (
            <ul className="space-y-1.5 max-h-40 overflow-y-auto">
              {files.map((f, i) => (
                <li key={i} className="flex items-center justify-between text-xs text-[#1e293b]">
                  <span className="truncate max-w-[260px]">{f.name}</span>
                  <span className="text-[#94a3b8] ml-2 flex-shrink-0">{formatSize(f.size)}</span>
                  {progress[f.name] != null && (
                    <div className="ml-2 w-16 h-1.5 bg-[#e0e7ff] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#4f46e5] rounded-full transition-all duration-300"
                        style={{ width: `${progress[f.name]}%` }}
                      />
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between px-6 py-4 border-t border-[#dde3f0] bg-[#f8fafc]">
          <span className="text-xs text-[#94a3b8]">{files.length} file(s) selected</span>
          <div className="flex gap-2">
            <button onClick={onClose} className="px-4 py-2 text-sm text-[#1e293b] border border-[#dde3f0] rounded-lg hover:bg-[#f0f4ff] transition-colors">
              Cancel
            </button>
            <button
              onClick={handleUpload}
              disabled={files.length === 0 || uploading}
              className="px-4 py-2 text-sm font-medium text-white bg-[#4f46e5] rounded-lg hover:bg-[#4338ca] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {uploading ? 'Uploading…' : 'Upload'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
