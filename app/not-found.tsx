import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-brand-bg text-brand-text flex items-center justify-center font-sans">
      <div className="text-center space-y-6">
        <div className="font-bebas text-[80px] leading-none tracking-widest text-brand-red">
          404
        </div>
        <div className="font-bebas text-3xl tracking-widest text-brand-text">
          TRANG KHÔNG TỒN TẠI
        </div>
        <p className="text-brand-muted text-sm font-mono max-w-xs mx-auto">
          Trang bạn tìm kiếm đã bị xóa hoặc không tồn tại.
        </p>
        <Link
          href="/"
          className="inline-block mt-4 px-6 py-3 bg-brand-red hover:bg-brand-red-dark text-white text-xs font-bold uppercase tracking-widest transition-colors"
        >
          Về trang chủ
        </Link>
      </div>
    </div>
  )
}
