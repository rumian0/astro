/**
 * 站内大 PNG 封面的本地 webp 副本映射。
 * 原图（public/image/mcy.png 等）保持原样不动，友链申请页、头像原图链接仍指向原图；
 * 卡片封面 / 头像等展示层走 webp 副本，减少首屏传输。
 */
const OPTIMIZED: Record<string, string> = {
  'https://mingcy.cn/image/mcy.png': '/image/pages/mcy.webp',
  '/image/mcy.png': '/image/pages/mcy.webp',
}

export function optimizedCover(src: string): string {
  return OPTIMIZED[src] ?? src
}
