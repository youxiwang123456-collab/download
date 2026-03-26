import { useState, useEffect } from 'react'
import { useCalc } from '../hooks/useCalc'
import { saveRecord } from '../utils/storage'
import { shareAsImage } from '../utils/share'
import InputCard from '../components/InputCard'
import NumberInput from '../components/NumberInput'
import ResultPanel from '../components/ResultPanel'

export default function CalculatorPage({ recordToLoad, onRecordLoaded }) {
  const [showToast, setShowToast] = useState(false)

  const {
    form,
    setField,
    addExtra,
    updateExtra,
    removeExtra,
    loadForm,
    result,
    priceBands
  } = useCalc()

  useEffect(() => {
    if (recordToLoad) {
      loadForm(recordToLoad)
      if (onRecordLoaded) {
        onRecordLoaded()
      }
    }
  }, [recordToLoad, loadForm, onRecordLoaded])

  const handleSave = () => {
    if (!result || !form.name.trim()) {
      alert('请输入商品名称和进货单价以保存记录')
      return
    }

    const record = {
      name: form.name.trim(),
      purchase: parseFloat(form.purchase) || 0,
      qty: parseFloat(form.qty) || 1,
      lossRate: parseFloat(form.lossRate) || 0,
      freight: parseFloat(form.freight) || 0,
      packPerUnit: parseFloat(form.packPerUnit) || 0,
      extras: form.extras.map(e => ({
        name: e.name,
        amount: parseFloat(e.amount) || 0
      })),
      targetMargin: form.targetMargin,
      // 计算结果
      totalCost: result.totalCost,
      sellable: result.sellable,
      unitCost: result.unitCost,
      breakeven: result.breakeven,
      suggestPrice: result.suggestPrice,
      unitProfit: result.unitProfit,
      totalProfit: result.totalProfit,
      marginRate: result.marginRate
    }

    const id = saveRecord(record)
    if (id) {
      setShowToast(true)
      setTimeout(() => {
        setShowToast(false)
      }, 1500)
    } else {
      alert('保存失败，请重试')
    }
  }

  const handleShare = async () => {
    if (!result) {
      alert('请先完成计算再分享')
      return
    }

    const filename = form.name.trim()
      ? `${form.name.trim()}-定价结果.png`
      : '定价结果.png'

    await shareAsImage('result-panel', filename)
  }

  return (
    <div className="min-h-screen bg-[#f5f2ed] pb-24">
      {/* Toast 提示 */}
      {showToast && (
        <div className="fixed bottom-24 left-1/2 transform -translate-x-1/2 bg-[#1e8c4e] text-white px-6 py-3 rounded-xl shadow-lg animate-fade-in z-50">
          ✅ 已保存到历史商品
        </div>
      )}
      {/* 1. 顶部标题栏 */}
      <div className="bg-white px-4 py-4 shadow-sm mb-3">
        <div className="flex items-center space-x-2">
          <div className="text-2xl">🧮</div>
          <div>
            <h1 className="text-xl font-bold text-gray-800">进货定价助手</h1>
            <p className="text-xs text-gray-500">成本透明 · 利润清晰</p>
          </div>
        </div>
      </div>

      <div className="px-4">
        {/* 2. 商品信息卡 */}
        <InputCard title="商品信息">
          <div className="mb-3">
            <input
              type="text"
              value={form.name}
              onChange={(e) => setField('name', e.target.value)}
              placeholder="输入商品名称（可选）"
              className="w-full px-3 py-3 bg-[#f5f2ed] rounded-lg border border-gray-200 focus:border-[#d4542a] outline-none transition-colors"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <NumberInput
              label="进货单价"
              value={form.purchase}
              onChange={(value) => setField('purchase', value)}
              unit="元"
              placeholder="0.00"
            />
            <NumberInput
              label="进货数量"
              value={form.qty}
              onChange={(value) => setField('qty', value)}
              unit="件"
              placeholder="1"
            />
          </div>
        </InputCard>

        {/* 3. 损耗与成本卡 */}
        <InputCard title="损耗与成本">
          <div className="grid grid-cols-2 gap-3">
            <NumberInput
              label="损耗率"
              value={form.lossRate}
              onChange={(value) => setField('lossRate', value)}
              unit="%"
              placeholder="0"
            />
            <NumberInput
              label="运费"
              value={form.freight}
              onChange={(value) => setField('freight', value)}
              unit="元"
              placeholder="0"
            />
          </div>
          <div className="mt-3">
            <NumberInput
              label="包装费/件"
              value={form.packPerUnit}
              onChange={(value) => setField('packPerUnit', value)}
              unit="元"
              placeholder="0"
            />
          </div>

          {/* 其他成本列表 */}
          {form.extras.length > 0 && (
            <div className="space-y-2 mt-3">
              <div className="text-xs text-gray-500">其他成本</div>
              {form.extras.map(extra => (
                <div key={extra.id} className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={extra.name}
                    onChange={(e) => updateExtra(extra.id, 'name', e.target.value)}
                    placeholder="成本名称"
                    className="flex-1 px-3 py-2 bg-[#f5f2ed] rounded border border-gray-200 focus:border-[#d4542a] outline-none text-sm"
                  />
                  <div className="relative flex-1">
                    <input
                      type="text"
                      inputMode="decimal"
                      value={extra.amount}
                      onChange={(e) => updateExtra(extra.id, 'amount', e.target.value)}
                      placeholder="金额"
                      className="w-full pl-3 pr-8 py-2 bg-[#f5f2ed] rounded border border-gray-200 focus:border-[#d4542a] outline-none text-sm font-mono"
                    />
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-sm text-gray-500">
                      元
                    </div>
                  </div>
                  <button
                    onClick={() => removeExtra(extra.id)}
                    className="px-2 py-2 text-gray-400 hover:text-red-500"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}

          <button
            onClick={addExtra}
            className="w-full mt-2 py-2 text-[#2a7dd4] text-sm border border-[#2a7dd4] rounded-lg hover:bg-[#2a7dd4] hover:text-white transition-colors"
          >
            ＋添加其他成本
          </button>
        </InputCard>

        {/* 4. 目标利润率卡 */}
        <InputCard title="目标利润率">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="text-lg font-bold text-[#d4542a]">
                {form.targetMargin}%
              </div>
              <div className="text-sm text-gray-500">
                5% - 200%
              </div>
            </div>
            <input
              type="range"
              min="5"
              max="200"
              value={form.targetMargin}
              onChange={(e) => setField('targetMargin', parseInt(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#d4542a]"
            />
            <div className="flex justify-between text-xs text-gray-400">
              <span>5%</span>
              <span>50%</span>
              <span>100%</span>
              <span>150%</span>
              <span>200%</span>
            </div>
          </div>
        </InputCard>

        {/* 5. 结果面板 */}
        {result && (
          <>
            <div id="result-panel">
              <ResultPanel
                result={result}
                priceBands={priceBands}
                targetMargin={form.targetMargin}
                productName={form.name}
              />
            </div>

            {/* 6. 保存和分享按钮 */}
            <div className="mt-6 space-y-3">
              <button
                onClick={handleSave}
                className="w-full py-3 bg-[#2a7dd4] text-white font-medium rounded-xl hover:bg-[#1e6bb8] transition-colors"
              >
                保存到历史商品
              </button>
              <button
                onClick={handleShare}
                className="w-full py-3 bg-[#f5f2ed] text-[#d4542a] font-medium rounded-xl border border-[#d4542a] hover:bg-[#d4542a] hover:text-white transition-colors"
              >
                📤 分享定价结果
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}