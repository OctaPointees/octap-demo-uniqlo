import Link from "next/link";
import type { ReactNode } from "react";

export interface LegalSection {
  id: string;
  title: string;
  paragraphs?: ReactNode[];
  items?: ReactNode[];
  /** Rendered after the paragraphs and items, e.g. a table. */
  extra?: ReactNode;
}

const LEGAL_PAGES = [
  { href: "/terms", label: "Điều khoản sử dụng" },
  { href: "/privacy", label: "Chính sách bảo mật" },
  { href: "/cookies", label: "Cookie và lưu trữ trình duyệt" },
] as const;

export type LegalHref = (typeof LEGAL_PAGES)[number]["href"];

/**
 * The layout the store's legal pages share: title, last-updated date, a table of contents, the
 * numbered sections, then links to the other legal pages. Plain text, no data: it renders on the
 * server.
 */
export function LegalPage({
  href,
  title,
  updatedOn,
  intro,
  sections,
}: {
  href: LegalHref;
  title: string;
  updatedOn: string;
  intro?: ReactNode;
  sections: LegalSection[];
}) {
  return (
    <div className="mx-auto w-full max-w-[760px] px-5 pt-8 sm:px-8">
      <h1 className="font-heading text-[40px] leading-none font-bold uppercase">{title}</h1>
      <p className="mt-3 text-sm text-muted-foreground">Cập nhật lần cuối: {updatedOn}</p>
      {intro && <p className="mt-6 leading-relaxed text-[#333]">{intro}</p>}

      <nav aria-label="Mục lục" className="mt-8 border-y py-6">
        <h2 className="font-heading text-sm font-bold tracking-[0.08em] uppercase">Mục lục</h2>
        <ol className="mt-3 grid list-decimal gap-1.5 pl-5 text-sm text-[#4a4a4a] sm:grid-cols-2">
          {sections.map((section) => (
            <li key={section.id}>
              <a href={`#${section.id}`} className="hover:underline">
                {section.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="flex flex-col gap-10 py-10">
        {sections.map((section, index) => (
          <section key={section.id} id={section.id} className="scroll-mt-24">
            <h2 className="font-heading text-xl font-bold uppercase">
              {index + 1}. {section.title}
            </h2>
            {section.paragraphs?.map((text, i) => (
              <p key={i} className="mt-3 leading-relaxed text-[#333]">
                {text}
              </p>
            ))}
            {section.items && (
              <ul className="mt-3 flex list-disc flex-col gap-2 pl-5 leading-relaxed text-[#333]">
                {section.items.map((text, i) => (
                  <li key={i}>{text}</li>
                ))}
              </ul>
            )}
            {section.extra}
          </section>
        ))}
      </div>

      <p className="border-t pt-6 text-sm text-muted-foreground">
        Xem thêm:{" "}
        {LEGAL_PAGES.filter((page) => page.href !== href).map((page, i) => (
          <span key={page.href}>
            {i > 0 && " · "}
            <Link href={page.href} className="underline">
              {page.label}
            </Link>
          </span>
        ))}{" "}
        ·{" "}
        <Link href="/orders" className="underline">
          Đơn hàng của tôi
        </Link>
      </p>
    </div>
  );
}

/** An inline link inside a legal page's text. */
export function LegalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="underline">
      {children}
    </Link>
  );
}
