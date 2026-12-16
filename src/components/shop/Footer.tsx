import Link from "next/link";

export const SHOP_CONTACTS = {
  instagram: "https://www.instagram.com/barno_abayas/",
  telegram: "https://t.me/barno_abayass",
  phone: "+998 00 000 00 00",
  hours: "09:00–21:00",
};

export function Footer() {
  return (
    <footer id="aloqa" className="mt-24 border-t border-line bg-surface">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-3 sm:px-6">
        <div>
          <p className="font-serif text-3xl">
            Abays <span className="italic text-gold-deep">by</span> Barno
          </p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">
            Dubay abayalari. Saytdan buyurtma bering — O&apos;zbekiston bo&apos;ylab yetkazib beramiz.
          </p>
        </div>
        <div className="text-sm">
          <p className="mb-3 text-xs uppercase tracking-[0.2em] text-muted">Aloqa</p>
          <ul className="space-y-2">
            <li>
              <a href={SHOP_CONTACTS.instagram} className="hover:text-gold-deep" target="_blank" rel="noopener noreferrer">
                Instagram — @barno_abayas
              </a>
            </li>
            <li>
              <a href={SHOP_CONTACTS.telegram} className="hover:text-gold-deep" target="_blank" rel="noopener noreferrer">
                Telegram — @barno_abayass
              </a>
            </li>
            <li>
              <a href={`tel:${SHOP_CONTACTS.phone.replace(/\s/g, "")}`} className="hover:text-gold-deep">
                {SHOP_CONTACTS.phone}
              </a>
            </li>
            <li className="text-muted">Ish vaqti: {SHOP_CONTACTS.hours}</li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="mb-3 text-xs uppercase tracking-[0.2em] text-muted">Do&apos;kon</p>
          <ul className="space-y-2">
            <li>
              <Link href="/katalog" className="hover:text-gold-deep">
                Katalog
              </Link>
            </li>
            <li>
              <Link href="/savat" className="hover:text-gold-deep">
                Savat
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <p className="border-t border-line py-5 text-center text-xs text-muted">© Abays by Barno</p>
    </footer>
  );
}
