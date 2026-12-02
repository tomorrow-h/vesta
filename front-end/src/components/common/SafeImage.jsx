import { useState } from 'react'

/** Ảnh có phương án dự phòng khi URL trống hoặc tải lỗi. */
export default function SafeImage({ src, alt = '', className = '', fallback = null, ...props }) {
    const [failedSrc, setFailedSrc] = useState('')
    if (!src || failedSrc === src) return fallback
    return <img className={className} src={src} alt={alt} loading="lazy" onError={() => setFailedSrc(src)} {...props} />
}
