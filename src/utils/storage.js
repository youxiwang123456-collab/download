const STORAGE_KEY = 'pricing_history';
const MAX_RECORDS = 50;

/**
 * 保存一条记录（自动加 id 和 date），超出50条删最旧的
 * @param {Object} record - 要保存的记录
 */
export function saveRecord(record) {
  try {
    const records = getRecords();

    // 为新记录添加 id 和 date
    const newRecord = {
      ...record,
      id: Date.now(),
      date: new Date().toLocaleDateString('zh-CN')
    };

    // 添加到数组开头（最新的在前）
    records.unshift(newRecord);

    // 如果超出最大数量，删除最旧的（数组末尾）
    if (records.length > MAX_RECORDS) {
      records.splice(MAX_RECORDS);
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    return newRecord.id;
  } catch (error) {
    console.error('保存记录失败:', error);
    return null;
  }
}

/**
 * 读取全部记录，返回数组，最新的在前
 * @returns {Array} 记录数组
 */
export function getRecords() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];

    const records = JSON.parse(data);
    // 确保返回的是数组，且按 id 倒序（最新的在前）
    return Array.isArray(records) ? records : [];
  } catch (error) {
    console.error('读取记录失败:', error);
    return [];
  }
}

/**
 * 按 id 删除一条记录
 * @param {number} id - 记录ID
 * @returns {boolean} 是否删除成功
 */
export function deleteRecord(id) {
  try {
    const records = getRecords();
    const initialLength = records.length;
    const filteredRecords = records.filter(record => record.id !== id);

    if (filteredRecords.length === initialLength) {
      return false; // 没找到对应id的记录
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(filteredRecords));
    return true;
  } catch (error) {
    console.error('删除记录失败:', error);
    return false;
  }
}

/**
 * 清空全部记录
 */
export function clearAll() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch (error) {
    console.error('清空记录失败:', error);
    return false;
  }
}

/**
 * 获取指定ID的记录
 * @param {number} id - 记录ID
 * @returns {Object|null} 记录对象或null
 */
export function getRecordById(id) {
  const records = getRecords();
  return records.find(record => record.id === id) || null;
}