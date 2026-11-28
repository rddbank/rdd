/**
 * App header shared by the standalone paper pages.
 * Logo asset lives in public/red-diamond-logo.svg. Interactive icons are
 * lucide.
 */
import { Globe, Headset } from "lucide-react";

export default function PaperHeader({ t = (k) => k, onLanguageClick = () => {}, onSupportClick = null, helpHref = "https://t.me/rdd_manager" }) {
  const scrollTop = () => window.scrollTo({ top: 0, behavior: "smooth" });
  return (
    <div className="flex items-center justify-between py-4 px-3 overflow-clip" style={{ backgroundImage: 'linear-gradient(in oklab 0deg, oklab(0% 0 0 / 0%) 0%, oklab(0% 0 0) 100%)' }}>
      {/* The page is a mobile design; on a wide screen the header keeps to
          the same column as the content below it. */}
      <div className="mx-auto flex w-full max-w-[480px] items-center justify-between gap-3">
      <button
        type="button"
        onClick={scrollTop}
        aria-label={t("logoLabel")}
        className="relative flex items-center gap-1.75 cursor-pointer bg-transparent rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black before:absolute before:-inset-2 before:content-['']"
      >
        <img
          src={`${import.meta.env.BASE_URL}red-diamond-logo.svg`}
          alt=""
          aria-hidden="true"
          width={141}
          height={28}
          className="h-7 w-auto"
          draggable={false}
        />
      </button>
      <div className="flex items-center gap-2">
        {onSupportClick ? (
          <button
            type="button"
            onClick={onSupportClick}
            aria-label={t("supportTitle")}
            className="paper-press paper-press-tint relative flex items-center justify-center p-1.5 rounded-xl cursor-pointer bg-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black before:absolute before:-inset-1 before:content-['']"
          >
            <div aria-hidden="true" className="flex items-center justify-center overflow-clip shrink-0 size-6">
              <Headset size={24} color="#FFFFFF" strokeWidth={1.8} />
            </div>
          </button>
        ) : (
          <a
            href={helpHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t("supportTitle")}
            className="paper-press paper-press-tint relative flex items-center justify-center p-1.5 rounded-xl cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black before:absolute before:-inset-1 before:content-['']"
          >
            <div aria-hidden="true" className="flex items-center justify-center overflow-clip shrink-0 size-6">
              <Headset size={24} color="#FFFFFF" strokeWidth={1.8} />
            </div>
          </a>
        )}
        <button
          type="button"
          onClick={onLanguageClick}
          aria-label={t("sheetTitle")}
          className="paper-press paper-press-tint relative flex items-center justify-center p-1.5 rounded-xl cursor-pointer bg-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black before:absolute before:-inset-1 before:content-['']"
        >
          <div aria-hidden="true" className="flex items-center justify-center overflow-clip shrink-0 size-6">
            <Globe size={24} color="#FFFFFF" strokeWidth={1.8} />
          </div>
        </button>
      </div>
      </div>
    </div>
  );
}
