import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Globe, Smartphone } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export function Header() {
  const { lang, toggleLang, t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  const isActive = (path: string, category?: string) => {
    if (category) {
      return location.pathname === '/products' && location.search.includes(`category=${category}`);
    }
    return location.pathname === path && !location.search;
  };

  const navLinkClass = (active: boolean) =>
    `relative py-1.5 text-sm font-semibold tracking-wide transition-colors ${
      active
        ? 'text-[#101827] after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:rounded-full after:bg-[#D6A84B]'
        : 'text-slate-600 hover:text-[#101827]'
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-white/40 bg-white/60 text-[#101827] backdrop-blur-xl backdrop-saturate-150 shadow-[0_8px_32px_rgba(16,24,39,0.08)]">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link to="/" className="flex items-center shrink-0 group">
          <img
            src="/images/raju-cell-point-logo.jpg"
            alt="RAJU CELL POINT"
            className="h-12 w-auto object-contain transition duration-200 group-hover:scale-105 sm:h-14"
          />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-6 lg:flex">
          <Link to="/" className={navLinkClass(isActive('/'))}>{t.nav.home}</Link>
          <a href="/#about" className={navLinkClass(false)}>{t.nav.about}</a>
          <Link to="/products" className={navLinkClass(isActive('/products'))}>{t.nav.products}</Link>
          <Link to="/products?category=mobiles" className={navLinkClass(isActive('/products', 'mobiles'))}>{t.nav.mobiles}</Link>
          <Link to="/products?category=air-conditioners" className={navLinkClass(isActive('/products', 'air-conditioners'))}>{t.nav.ac}</Link>
          <Link to="/products?category=televisions" className={navLinkClass(isActive('/products', 'televisions'))}>{t.nav.tv}</Link>
          <Link to="/products?category=accessories" className={navLinkClass(isActive('/products', 'accessories'))}>{t.nav.accessories}</Link>
          <a href="/#contact" className={navLinkClass(false)}>{t.nav.contact}</a>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleLang}
            aria-label="Switch language"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D6A84B]/40 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#101827] shadow-sm transition hover:border-[#D6A84B] hover:bg-amber-50/40"
          >
            <Globe className="size-3.5 text-[#D6A84B]" />
            <span>{lang === 'en' ? 'తెలుగు' : 'English'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="inline-flex size-9 items-center justify-center rounded-xl border border-slate-200 text-[#101827] lg:hidden"
            aria-label="Toggle menu"
          >
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="border-t border-slate-200 bg-white/95 px-4 py-4 backdrop-blur-md lg:hidden">
          <div className="grid grid-cols-2 gap-3 text-sm font-semibold text-slate-700">
            <Link to="/" onClick={() => setMenuOpen(false)} className="rounded-xl px-3 py-2 hover:bg-slate-100">{t.nav.home}</Link>
            <Link to="/#about" onClick={() => setMenuOpen(false)} className="rounded-xl px-3 py-2 hover:bg-slate-100">{t.nav.about}</Link>
            <Link to="/products" onClick={() => setMenuOpen(false)} className="rounded-xl px-3 py-2 hover:bg-slate-100">{t.nav.products}</Link>
            <Link to="/products?category=mobiles" onClick={() => setMenuOpen(false)} className="rounded-xl px-3 py-2 hover:bg-slate-100">{t.nav.mobiles}</Link>
            <Link to="/products?category=air-conditioners" onClick={() => setMenuOpen(false)} className="rounded-xl px-3 py-2 hover:bg-slate-100">{t.nav.ac}</Link>
            <Link to="/products?category=televisions" onClick={() => setMenuOpen(false)} className="rounded-xl px-3 py-2 hover:bg-slate-100">{t.nav.tv}</Link>
            <Link to="/products?category=accessories" onClick={() => setMenuOpen(false)} className="rounded-xl px-3 py-2 hover:bg-slate-100">{t.nav.accessories}</Link>
            <Link to="/#contact" onClick={() => setMenuOpen(false)} className="rounded-xl px-3 py-2 hover:bg-slate-100">{t.nav.contact}</Link>
          </div>
        </div>
      )}
    </header>
  );
}
