import { useState } from 'react'

export default function ResultPanel({ result, priceBands, targetMargin, productName }) {
  const [selectedBandIndex, setSelectedBandIndex] = useState(1) // 默认选中目标利润

  if (!result) return null

  // 根据目标利润率确定徽标颜色
  const getMarginBadgeColor = () => {
    if (targetMargin >= 30) return 'bg-green-500'
    if (targetMargin >= 15) return 'bg-yellow-500'
    return 'bg-red-500'
  }

  return (
    <div className="space-y-4">
      {/* A. 主结果卡 */}
      <div className="bg-[#1a1714] text-white rounded-2xl p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="text-sm opacity-80">综合成本</div>
          <div className={`${getMarginBadgeColor()} text-xs px-2 py-1 rounded-full`}>
            利润率 {targetMargin}%
          </div>
        </div>
        <div className="text-2xl font-bold mb-1">
          ¥{result.suggestPrice.toFixed(2)}
        </div>
        <div className="text-sm opacity-80">建议售价</div>

        {productName && (
          <div className="mt-4 pt-3 border-t border-white/20 text-sm">
            商品：{productName}
          </div>
        )}
      </div>

      {/* B. 三档价格卡 */}
      <div className="flex space-x-2">
        {priceBands.map((band, index) => (
          <div
            key={band.label}
            className={`flex-1 rounded-xl p-3 cursor-pointer transition-all ${
              selectedBandIndex === index
                ? 'bg-[#2a7dd4] text-white'
                : 'bg-white border border-gray-200'
            }`}
            onClick={() => setSelectedBandIndex(index)}
          >
            <div className={`text-xs font-medium ${
              selectedBandIndex === index ? 'text-white/90' : 'text-gray-500'
            }`}>
              {band.label}
            </div>
            <div className={`text-lg font-bold mt-1 ${
              selectedBandIndex === index ? 'text-white' : 'text-gray-800'
            }`}>
              ¥{band.price.toFixed(2)}
            </div>
            <div className={`text-xs ${
              selectedBandIndex === index ? 'text-white/80' : 'text-gray-500'
            }`}>
              {band.margin}%
            </div>
          </div>
        ))}
      </div>

      {/* C. 利润明细展开区 */}
      <div className="bg-white rounded-2xl p-4 space-y-3">
        <div className="text-sm font-medium text-gray-700">利润明细</div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <div className="text-xs text-gray-500">进货总成本</div>
            <div className="text-base font-mono">¥{result.totalCost.toFixed(2)}</div>
          </div>

          <div>
            <div className="text-xs text-gray-500">可售件数</div>
            <div className="text-base font-mono">{result.sellable} 件</div>
          </div>

          <div>
            <div className="text-xs text-gray-500">每件综合成本</div>
            <div className="text-base font-mono">¥{result.unitCost.toFixed(2)}</div>
          </div>

          <div>
            <div className="text-xs text-gray-500">每件利润</div>
            <div className="text-base font-mono text-green-600">
              ¥{result.unitProfit.toFixed(2)}
            </div>
          </div>

          <div>
            <div className="text-xs text-gray-500">全部售出总利润</div>
            <div className="text-base font-mono text-green-600">
              ¥{result.totalProfit.toFixed(2)}
            </div>
          </div>

          <div>
            <div className="text-xs text-gray-500">保本最低售价</div>
            <div className="text-base font-mono text-red-500">
              ¥{result.breakeven.toFixed(2)}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}