export function Toast({ message, type = 'success', onClose }) {
  const colors = {
    success: 'bg-[#4f46e5] text-white',
    error:   'bg-red-600 text-white',
    warning: 'bg-amber-500 text-white',
  }
  return (
    <div className="fixed bottom-6 right-6 z-50">
      <div className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg text-sm font-medium max-w-sm ${colors[type]}`}>
        <span className="flex-1">{message}</span>
        <button
          onClick={onClose}
          className="ml-2 opacity-70 hover:opacity-100 transition-opacity text-lg leading-none"
        >
          ×
        </button>
      </div>
    </div>
  )
}
