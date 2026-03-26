export default function InputCard({ title, children }) {
  return (
    <div className="bg-white rounded-2xl p-4 mb-3 shadow-sm">
      {title && (
        <div className="text-[11px] uppercase text-gray-500 font-medium mb-2">
          {title}
        </div>
      )}
      <div className="space-y-3">
        {children}
      </div>
    </div>
  )
}