import html2canvas from 'html2canvas'

/**
 * 截取指定 DOM 元素为图片并触发下载或分享
 * @param {string} elementId - 要截图的元素 id
 * @param {string} filename  - 下载文件名
 */
export async function shareAsImage(elementId, filename = '定价结果.png') {
  const el = document.getElementById(elementId)
  if (!el) return

  const canvas = await html2canvas(el, {
    backgroundColor: '#f5f2ed',
    scale: 2,          // 2倍分辨率，清晰
    useCORS: true,
    logging: false,
  })

  // 优先使用 Web Share API（手机浏览器支持，可直接分享到微信）
  if (navigator.canShare) {
    try {
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
      const file = new File([blob], filename, { type: 'image/png' })
      await navigator.share({ files: [file], title: '定价结果' })
      return
    } catch (e) {
      // 用户取消分享，不报错
      if (e.name !== 'AbortError') console.warn(e)
      return
    }
  }

  // 降级：直接下载图片
  const link = document.createElement('a')
  link.download = filename
  link.href = canvas.toDataURL('image/png')
  link.click()
}