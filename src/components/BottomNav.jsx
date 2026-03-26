export default function BottomNav({ activePage, onChange }) {
  const tabs = [
    { id: 'calc', icon: '🧮', label: '定价计算' },
    { id: 'history', icon: '📦', label: '历史商品' }
  ]

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 h-[60px]">
      <div className="flex h-full">
        {tabs.map(tab => {
          const isActive = activePage === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => onChange(tab.id)}
              className="flex-1 flex flex-col items-center justify-center transition-colors duration-150"
            >
              <div className={`text-xl mb-1 transition-colors duration-150 ${
                isActive ? 'text-[#d4542a]' : 'text-gray-400'
              }`}>
                {tab.icon}
              </div>
              <div className={`text-xs transition-colors duration-150 ${
                isActive ? 'text-[#d4542a] font-medium' : 'text-gray-400'
              }`}>
                {tab.label}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}