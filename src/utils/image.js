/**
 * 图片压缩工具
 * 在浏览器端用 canvas 压缩图片，减小上传体积、节省存储空间。
 * 保留原图比例，超过最大边长时等比缩放；输出为 JPEG。
 */

const MAX_EDGE = 1600       // 图片最大边长（像素）
const QUALITY = 0.82        // JPEG 质量（0~1）
const MAX_BYTES = 2 * 1024 * 1024  // 压缩目标：单张尽量控制在 2MB 以内

/**
 * 压缩图片文件，返回 File 对象（失败时返回原文件，不阻断上传）
 * @param {File} file 原始图片文件
 * @returns {Promise<File>}
 */
export async function compressImage(file) {
  // 非图片或动图（gif）不处理，避免丢失动画
  if (!file.type.startsWith('image/') || file.type === 'image/gif') {
    return file
  }

  try {
    const dataUrl = await readAsDataURL(file)
    const img = await loadImage(dataUrl)

    let { width, height } = img
    if (width > MAX_EDGE || height > MAX_EDGE) {
      const ratio = Math.min(MAX_EDGE / width, MAX_EDGE / height)
      width = Math.round(width * ratio)
      height = Math.round(height * ratio)
    }

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    // 白底填充，避免透明 PNG 转 JPEG 后变黑
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, width, height)
    ctx.drawImage(img, 0, 0, width, height)

    let blob = await canvasToBlob(canvas, 'image/jpeg', QUALITY)

    // 若压缩后仍超过目标大小，逐步降低质量
    let quality = QUALITY
    while (blob.size > MAX_BYTES && quality > 0.5) {
      quality -= 0.1
      blob = await canvasToBlob(canvas, 'image/jpeg', quality)
    }

    const name = file.name.replace(/\.[^.]+$/, '') + '.jpg'
    const compressed = new File([blob], name, { type: 'image/jpeg' })
    // 只有压缩后确实更小才使用压缩版
    return compressed.size < file.size ? compressed : file
  } catch (e) {
    console.warn('图片压缩失败，将上传原图', e)
    return file
  }
}

function readAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => resolve(e.target.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('canvas 转换失败'))),
      type,
      quality
    )
  })
}
