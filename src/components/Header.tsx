import Link from "next/link";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

export default function Header({
  items,
  onMenuClick,
}: {
  items: BreadcrumbItem[];
  onMenuClick: () => void;
}) {
  return (
    <header className="sticky top-0 z-30 bg-white border-b flex items-center gap-3 px-4 py-3 min-w-0">
      <button
        onClick={onMenuClick}
        className="shrink-0 bg-white border rounded-md px-3 py-1.5 text-sm"
        aria-label="사이드바 열기/닫기"
      >
        ☰
      </button>
      <nav className="flex items-center gap-1.5 min-w-0 text-sm">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <span key={index} className="flex items-center gap-1.5 min-w-0">
              {index > 0 && <span className="text-gray-300">/</span>}
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className="text-gray-500 hover:text-black truncate max-w-[16rem]"
                  title={item.label}
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  className={`truncate max-w-[16rem] ${
                    isLast ? "font-semibold text-black" : "text-gray-500"
                  }`}
                  title={item.label}
                >
                  {item.label}
                </span>
              )}
            </span>
          );
        })}
      </nav>
    </header>
  );
}
