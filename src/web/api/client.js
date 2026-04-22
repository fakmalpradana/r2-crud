const BASE = '/api'

export async function fetchObjects(prefix) {
  const url = prefix
    ? `${BASE}/objects?prefix=${encodeURIComponent(prefix)}`
    : `${BASE}/objects`
  const res = await fetch(url)
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function uploadFiles(files, prefix) {
  const form = new FormData()
  if (prefix) form.append('prefix', prefix)
  for (const file of files) form.append('files', file)
  const res = await fetch(`${BASE}/upload`, { method: 'POST', body: form })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function downloadObject(key) {
  const res = await fetch(`${BASE}/download/${encodeURIComponent(key)}`)
  if (!res.ok) throw new Error(await res.text())
  const blob = await res.blob()
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = key.split('/').pop()
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export async function updateObject(key, file) {
  const form = new FormData()
  form.append('file', file)
  const res = await fetch(`${BASE}/update/${encodeURIComponent(key)}`, {
    method: 'PUT',
    body: form,
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function deleteObjects(keys) {
  const res = await fetch(`${BASE}/delete`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ keys }),
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function fetchObjectInfo(key) {
  const res = await fetch(`${BASE}/info/${encodeURIComponent(key)}`)
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}
