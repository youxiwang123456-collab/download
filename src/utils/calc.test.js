import { calcPricing, getPriceBands, calcMarginFromPrice } from './calc.js';

/**
 * 运行所有测试
 */
export function runTests() {
  console.log('🚀 开始计算逻辑测试...\n');

  let allPassed = true;

  // 用例1：标准场景
  // 进货单价45元，100件，损耗3%，运费80元，包装1.5元/件，无其他成本，目标利润40%
  // 期望：totalCost=4730, sellable=97, unitCost≈48.76, suggestPrice≈68.26
  console.log('📋 用例1：标准场景');
  const case1 = calcPricing({
    purchase: 45,
    qty: 100,
    lossRate: 3,
    freight: 80,
    packPerUnit: 1.5,
    extras: [],
    targetMargin: 40
  });

  const case1Expected = {
    totalCost: 4730,
    sellable: 97,
    unitCost: 48.76,
    suggestPrice: 68.26
  };

  const case1Results = [
    { label: 'totalCost', actual: case1.totalCost, expected: case1Expected.totalCost },
    { label: 'sellable', actual: case1.sellable, expected: case1Expected.sellable },
    { label: 'unitCost', actual: case1.unitCost, expected: case1Expected.unitCost, epsilon: 0.01 },
    { label: 'suggestPrice', actual: case1.suggestPrice, expected: case1Expected.suggestPrice, epsilon: 0.01 }
  ];

  let case1Passed = true;
  case1Results.forEach(test => {
    const epsilon = test.epsilon || 0;
    const passed = Math.abs(test.actual - test.expected) <= epsilon;
    if (!passed) {
      case1Passed = false;
      console.log(`❌ ${test.label}: 期望${test.expected} 实际${test.actual}`);
    }
  });

  if (case1Passed) {
    console.log('✅ 用例1通过');
  } else {
    allPassed = false;
  }
  console.log('');

  // 用例2：零损耗
  // 进货单价10元，10件，损耗0%，无其他成本，目标利润30%
  // 期望：totalCost=100, sellable=10, unitCost=10, suggestPrice=13
  console.log('📋 用例2：零损耗');
  const case2 = calcPricing({
    purchase: 10,
    qty: 10,
    lossRate: 0,
    freight: 0,
    packPerUnit: 0,
    extras: [],
    targetMargin: 30
  });

  const case2Expected = {
    totalCost: 100,
    sellable: 10,
    unitCost: 10,
    suggestPrice: 13
  };

  const case2Results = [
    { label: 'totalCost', actual: case2.totalCost, expected: case2Expected.totalCost },
    { label: 'sellable', actual: case2.sellable, expected: case2Expected.sellable },
    { label: 'unitCost', actual: case2.unitCost, expected: case2Expected.unitCost },
    { label: 'suggestPrice', actual: case2.suggestPrice, expected: case2Expected.suggestPrice }
  ];

  let case2Passed = true;
  case2Results.forEach(test => {
    const passed = Math.abs(test.actual - test.expected) <= 0.001;
    if (!passed) {
      case2Passed = false;
      console.log(`❌ ${test.label}: 期望${test.expected} 实际${test.actual}`);
    }
  });

  if (case2Passed) {
    console.log('✅ 用例2通过');
  } else {
    allPassed = false;
  }
  console.log('');

  // 用例3：边界 - 高损耗
  // 进货单价20元，5件，损耗50%，目标利润20%
  // 期望：sellable=2（向下取整 5×0.5=2.5→2）
  console.log('📋 用例3：边界 - 高损耗');
  const case3 = calcPricing({
    purchase: 20,
    qty: 5,
    lossRate: 50,
    freight: 0,
    packPerUnit: 0,
    extras: [],
    targetMargin: 20
  });

  const case3Expected = {
    sellable: 2
  };

  const case3Results = [
    { label: 'sellable', actual: case3.sellable, expected: case3Expected.sellable }
  ];

  let case3Passed = true;
  case3Results.forEach(test => {
    const passed = test.actual === test.expected;
    if (!passed) {
      case3Passed = false;
      console.log(`❌ ${test.label}: 期望${test.expected} 实际${test.actual}`);
    }
  });

  if (case3Passed) {
    console.log('✅ 用例3通过');
  } else {
    allPassed = false;
  }
  console.log('');

  // 用例4：反推利润率
  // unitCost=50，salePrice=75
  // 期望：marginRate=50%
  console.log('📋 用例4：反推利润率');
  const margin = calcMarginFromPrice(50, 75);
  const expectedMargin = 50;
  const marginPassed = Math.abs(margin - expectedMargin) <= 0.1;

  if (marginPassed) {
    console.log(`✅ 反推利润率通过: ${margin}%`);
  } else {
    console.log(`❌ 反推利润率失败: 期望${expectedMargin}% 实际${margin}%`);
    allPassed = false;
  }
  console.log('');

  // 测试三档定价方案
  console.log('📋 测试三档定价方案');
  const bands = getPriceBands(100, 30);
  const bandsPassed = bands.length === 3 &&
    bands[0].label === '保本价' && bands[0].margin === 0 &&
    bands[1].label === '目标利润' && bands[1].margin === 30 &&
    bands[2].label === '高利润' && bands[2].margin === 51; // 30 * 1.7 = 51

  if (bandsPassed) {
    console.log('✅ 三档定价方案通过');
    console.log(`   1. ${bands[0].label}: ${bands[0].price}元 (利润率${bands[0].margin}%)`);
    console.log(`   2. ${bands[1].label}: ${bands[1].price}元 (利润率${bands[1].margin}%)`);
    console.log(`   3. ${bands[2].label}: ${bands[2].price}元 (利润率${bands[2].margin}%)`);
  } else {
    console.log('❌ 三档定价方案失败');
    allPassed = false;
  }
  console.log('');

  // 测试边界情况：purchase <= 0
  console.log('📋 测试边界情况：purchase <= 0');
  const edgeCase = calcPricing({
    purchase: 0,
    qty: 10,
    lossRate: 0,
    freight: 0,
    packPerUnit: 0,
    extras: [],
    targetMargin: 30
  });

  const edgePassed = edgeCase.totalCost === 0 &&
    edgeCase.sellable === 0 &&
    edgeCase.unitCost === 0 &&
    edgeCase.suggestPrice === 0;

  if (edgePassed) {
    console.log('✅ 边界情况通过');
  } else {
    console.log('❌ 边界情况失败');
    allPassed = false;
  }
  console.log('');

  // 测试损耗率>=100%
  console.log('📋 测试损耗率>=100%');
  const loss100Case = calcPricing({
    purchase: 10,
    qty: 10,
    lossRate: 100,
    freight: 0,
    packPerUnit: 0,
    extras: [],
    targetMargin: 30
  });

  console.log(`   损耗率100%时sellable: ${loss100Case.sellable}, unitCost: ${loss100Case.unitCost}`);
  console.log('   （应显示警告：损耗率不能达到100%）');
  console.log('');

  // 最终总结
  console.log('='.repeat(40));
  if (allPassed) {
    console.log('🎉 所有测试通过！');
  } else {
    console.log('⚠️  部分测试失败，请检查上述错误');
  }
  console.log('='.repeat(40));

  return allPassed;
}

// 如果在浏览器环境中直接运行，自动执行测试
if (typeof window !== 'undefined' && typeof window.document !== 'undefined') {
  // 延迟执行，确保控制台已经准备好
  setTimeout(() => {
    runTests();
  }, 100);
}