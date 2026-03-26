import { useState, useMemo } from 'react'
import { calcPricing, getPriceBands } from '../utils/calc'

export function useCalc() {
  // 表单状态，初始值：
  const [form, setForm] = useState({
    name: '',
    purchase: '',
    qty: '1',
    lossRate: '0',
    freight: '0',
    packPerUnit: '0',
    extras: [],          // [{id, name, amount}]
    targetMargin: 30,
  })

  // 用 useMemo 实时计算结果，form 任意字段变化都重新计算
  const result = useMemo(() => {
    const purchase = parseFloat(form.purchase) || 0
    if (purchase <= 0) return null   // 还没填进货价，不显示结果
    return calcPricing({
      purchase,
      qty: parseFloat(form.qty) || 1,
      lossRate: parseFloat(form.lossRate) || 0,
      freight: parseFloat(form.freight) || 0,
      packPerUnit: parseFloat(form.packPerUnit) || 0,
      extras: form.extras.map(e => ({ name: e.name, amount: parseFloat(e.amount) || 0 })),
      targetMargin: form.targetMargin,
    })
  }, [form])

  const priceBands = useMemo(() => {
    if (!result) return []
    return getPriceBands(result.unitCost, form.targetMargin)
  }, [result, form.targetMargin])

  // 更新单个字段
  function setField(key, value) {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  // extras 操作
  function addExtra() {
    setForm(prev => ({
      ...prev,
      extras: [...prev.extras, { id: Date.now(), name: '', amount: '' }]
    }))
  }
  function updateExtra(id, key, value) {
    setForm(prev => ({
      ...prev,
      extras: prev.extras.map(e => e.id === id ? { ...e, [key]: value } : e)
    }))
  }
  function removeExtra(id) {
    setForm(prev => ({ ...prev, extras: prev.extras.filter(e => e.id !== id) }))
  }

  // 重置表单
  function resetForm() {
    setForm({
      name: '',
      purchase: '',
      qty: '1',
      lossRate: '0',
      freight: '0',
      packPerUnit: '0',
      extras: [],
      targetMargin: 30
    })
  }

  // 从历史记录加载数据到表单
  function loadForm(record) {
    if (!record) return

    setForm({
      name: record.name || '',
      purchase: record.purchase?.toString() || '',
      qty: record.qty?.toString() || '1',
      lossRate: record.lossRate?.toString() || '0',
      freight: record.freight?.toString() || '0',
      packPerUnit: record.packPerUnit?.toString() || '0',
      extras: (record.extras || []).map((extra, index) => ({
        id: Date.now() + index, // 生成唯一id
        name: extra.name || '',
        amount: extra.amount?.toString() || '0'
      })),
      targetMargin: record.targetMargin || 30
    })
  }

  return {
    form,
    setField,
    addExtra,
    updateExtra,
    removeExtra,
    resetForm,
    loadForm,
    result,
    priceBands
  }
}