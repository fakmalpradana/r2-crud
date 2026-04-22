const IMAGE_EXTS = new Set(['jpg','jpeg','png','gif','webp','svg','bmp','ico','avif','tiff'])
const DOC_EXTS = new Set(['pdf','doc','docx','txt','md','csv','xls','xlsx','ppt','pptx','rtf'])
const VIDEO_EXTS = new Set(['mp4','mov','avi','mkv','webm','flv','wmv','m4v'])

export function getFileType(key) {
  const ext = key.split('.').pop()?.toLowerCase() ?? ''
  if (IMAGE_EXTS.has(ext)) return 'image'
  if (DOC_EXTS.has(ext)) return 'document'
  if (VIDEO_EXTS.has(ext)) return 'video'
  return 'other'
}

export function getFileIcon(key) {
  const type = getFileType(key)
  if (type === 'image') return '🖼'
  if (type === 'document') return '📄'
  if (type === 'video') return '🎬'
  return '📦'
}
