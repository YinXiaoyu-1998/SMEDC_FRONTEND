/**
 * 触发浏览器下载。使用契约地址、服务端签发的短时链接或本地 Blob URL；
 * 这里只负责一次用户可见的下载动作，不隐藏、不自动重试。
 */
export function triggerBrowserDownload(url: string, filename?: string): void {
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.rel = "noopener";
  if (filename !== undefined) anchor.download = filename;
  anchor.style.display = "none";
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
}
