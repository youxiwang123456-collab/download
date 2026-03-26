/**
 * 主计算函数
 * @param {Object} input
 * @param {number} input.purchase     - 进货单价（元）
 * @param {number} input.qty          - 进货数量（件）
 * @param {number} input.lossRate     - 损耗率（%，如填5表示5%）
 * @param {number} input.freight      - 总运费（元）
 * @param {number} input.packPerUnit  - 每件包装费（元）
 * @param {Array}  input.extras       - 其他成本列表 [{name, amount}]
 * @param {number} input.targetMargin - 目标利润率（%）
 * @returns {Object} 计算结果
 */
export function calcPricing(input) {
  const {
    purchase = 0,
    qty = 0,
    lossRate = 0,
    freight = 0,
    packPerUnit = 0,
    extras = [],
    targetMargin = 0
  } = input;

  // 边界处理：purchase、qty 为0或负数时，所有结果返回0
  if (purchase <= 0 || qty <= 0) {
    return {
      totalCost: 0,
      sellable: 0,
      unitCost: 0,
      breakeven: 0,
      suggestPrice: 0,
      unitProfit: 0,
      totalProfit: 0,
      marginRate: 0,
      priceAtMargin: () => 0
    };
  }

  // 损耗率不能达到100%
  if (lossRate >= 100) {
    console.warn('损耗率不能达到100%');
    return {
      totalCost: 0,
      sellable: 0,
      unitCost: Infinity,
      breakeven: 0,
      suggestPrice: 0,
      unitProfit: 0,
      totalProfit: 0,
      marginRate: 0,
      priceAtMargin: () => 0
    };
  }

  // 计算进货总成本
  const purchaseCost = purchase * qty;
  const totalPackCost = packPerUnit * qty;
  const extrasTotal = extras.reduce((sum, item) => sum + (item.amount || 0), 0);
  const totalCost = purchaseCost + freight + totalPackCost + extrasTotal;

  // 计算实际可售件数（扣除损耗后，向下取整）
  const lossFactor = (100 - lossRate) / 100;
  const sellable = Math.floor(qty * lossFactor);

  // sellable 为0时的处理
  if (sellable === 0) {
    return {
      totalCost: round2(totalCost),
      sellable: 0,
      unitCost: Infinity,
      breakeven: 0,
      suggestPrice: 0,
      unitProfit: 0,
      totalProfit: 0,
      marginRate: 0,
      priceAtMargin: () => 0
    };
  }

  // 每件综合成本（先计算精确值，然后四舍五入）
  const unitCostRaw = totalCost / sellable;
  const unitCost = round2(unitCostRaw);

  // 保本售价（利润率0%）
  const breakeven = unitCost;

  // 建议售价
  const suggestPrice = unitCost * (1 + targetMargin / 100);

  // 每件利润
  const unitProfit = suggestPrice - unitCost;

  // 全部售出总利润
  const totalProfit = unitProfit * sellable;

  // 实际利润率
  const marginRate = targetMargin; // 因为是按目标利润率计算的

  // 辅助函数：给定利润率m时的售价
  const priceAtMargin = (margin) => unitCost * (1 + margin / 100);

  return {
    totalCost: round2(totalCost),
    sellable,
    unitCost,
    breakeven: round2(breakeven),
    suggestPrice: round2(suggestPrice),
    unitProfit: round2(unitProfit),
    totalProfit: round2(totalProfit),
    marginRate: round2(marginRate),
    priceAtMargin: (margin) => round2(priceAtMargin(margin))
  };
}

/**
 * 生成三档定价方案
 * @param {number} unitCost       - 每件综合成本
 * @param {number} targetMargin   - 目标利润率%
 * @returns {Array} 三档方案 [{label, margin, price, unitProfit}]
 */
export function getPriceBands(unitCost, targetMargin) {
  if (unitCost <= 0 || targetMargin < 0) {
    return [];
  }

  const bands = [
    {
      label: '保本价',
      margin: 0,
      price: round2(unitCost),
      unitProfit: 0
    },
    {
      label: '目标利润',
      margin: targetMargin,
      price: round2(unitCost * (1 + targetMargin / 100)),
      unitProfit: round2(unitCost * (targetMargin / 100))
    },
    {
      label: '高利润',
      margin: Math.round(targetMargin * 1.7),
      price: round2(unitCost * (1 + (targetMargin * 1.7) / 100)),
      unitProfit: round2(unitCost * ((targetMargin * 1.7) / 100))
    }
  ];

  return bands;
}

/**
 * 根据期望售价反推利润率
 * @param {number} unitCost   - 每件综合成本
 * @param {number} salePrice  - 实际售价
 * @returns {number} 利润率（%，保留1位小数）
 */
export function calcMarginFromPrice(unitCost, salePrice) {
  if (unitCost <= 0 || salePrice <= 0) {
    return 0;
  }
  const margin = ((salePrice - unitCost) / unitCost) * 100;
  return round1(margin);
}

// 辅助函数：保留2位小数（四舍五入）
function round2(num) {
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

// 辅助函数：保留1位小数（四舍五入）
function round1(num) {
  return Math.round((num + Number.EPSILON) * 10) / 10;
}