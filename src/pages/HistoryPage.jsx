import { useState, useEffect } from 'react'
import { getRecords, deleteRecord, clearAll } from '../utils/storage'

export default function HistoryPage({ onLoadRecord, isVisible }) {
  const [records, setRecords] = useState([])

  useEffect(() => {
    if (isVisible) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setRecords(getRecords())
    }
  }, [isVisible])

  function handleDelete(id) {
    deleteRecord(id)
    const items = getRecords()
    setRecords(items)
  }

  function handleClearAll() {
    if (window.confirm('确定要清空所有历史记录吗？此操作不可撤销。')) {
      clearAll()
      const items = getRecords()
      setRecords(items)
    }
  }

  return (
    <div className="min-h-screen bg-[#f5f2ed] pb-20">
      {/* A. 顶部标题栏 */}
      <div className="bg-white px-4 py-4 shadow-sm mb-3">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-800">历史商品</h1>
          {records.length > 0 && (
            <button
              onClick={handleClearAll}
              className="text-sm text-gray-500 hover:text-red-500 transition-colors"
            >
              清空全部
            </button>
          )}
        </div>
      </div>

      <div className="px-4">
        {/* B. 空状态 */}
        {records.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="text-5xl mb-4">📦</div>
            <div className="text-lg font-medium text-gray-700 mb-2">暂无记录</div>
            <div className="text-sm text-gray-500 text-center">
              计算完成后点击保存即可
            </div>
          </div>
        ) : (
          <>
            {/* C. 记录列表 */}
            <div className="space-y-3">
              {records.map(record => (
                <div
                  key={record.id}
                  className="bg-white rounded-2xl px-4 py-3.5 shadow-sm"
                >
                  <div
                    className="cursor-pointer hover:bg-gray-50 transition-colors rounded-2xl"
                    onClick={() => onLoadRecord && onLoadRecord(record)}
                  >
                    <div className="flex items-start">
                      {/* 左侧：商品信息 */}
                      <div className="flex-shrink min-w-0">
                        <div className="text-[14px] font-bold text-gray-800 mb-1 truncate">
                          {record.name || '未命名商品'}
                        </div>
                        <div className="text-[12px] text-gray-500 mb-1">
                          {record.date} · 进货 {record.qty} 件 · 损耗 {record.lossRate}%
                        </div>
                        <div className="text-[12px] text-gray-500">
                          进货单价 ¥{record.purchase.toFixed(2)} · 运费 ¥{record.freight.toFixed(2)}
                        </div>
                      </div>

                      {/* 中间：自动撑开 */}
                      <div className="flex-grow"></div>

                      {/* 右侧：利润数据 */}
                      <div className="flex-shrink-0 text-right mr-2 whitespace-nowrap">
                        <div className="text-[16px] font-bold text-[#1e8c4e] mb-1">
                          ¥{record.unitProfit.toFixed(2)}
                        </div>
                        <div className="text-[12px] text-gray-500 mb-1">
                          利润率 {record.marginRate.toFixed(1)}%
                        </div>
                        <div className="text-[12px] text-gray-500">
                          建议售价 ¥{record.suggestPrice.toFixed(2)}
                        </div>
                      </div>
                    </div>

                    {/* 其他成本提示（如果有的话） */}
                    {record.extras && record.extras.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-gray-100">
                        <div className="text-[12px] text-gray-500">
                          其他成本：{record.extras.map(e => `${e.name} ¥${e.amount.toFixed(2)}`).join('、')}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* × 删除按钮 */}
                  <div className="flex justify-end mt-3">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDelete(record.id)
                      }}
                      className="px-3 py-1.5 text-sm bg-[#f5f2ed] text-gray-500 hover:bg-[#fee2e2] hover:text-[#dc2626] rounded-lg transition-colors"
                    >
                      删除
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* D. 底部统计 */}
            <div className="mt-4 text-center text-sm text-gray-500">
              共 {records.length} 条记录
            </div>
          </>
        )}
      </div>
    </div>
  )
}