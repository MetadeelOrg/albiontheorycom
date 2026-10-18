"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const services = [
  ["/services", "All Game Development Services"],
  ["/game-art-services", "Game Art Services"],
  ["/services/unity-game-development", "Unity Game Development"],
  ["/services/unreal-engine-game-development", "Unreal Engine Game Development"],
  ["/services/mobile-game-development", "Mobile Game Development"],
  ["/services/blockchain-game-development", "Blockchain Game Development"],
  ["/services/web3-game-development", "Web3 Game Development"],
  ["/services/casino-game-development", "Casino Game Development"],
  ["/services/poker-game-development", "Poker Game Development"],
  ["/services/slot-game-development", "Slot Game Development"],
  ["/white-label-casino", "White Label Casino"],
];

export default function SiteHeader() {
  const pathname = usePathname();
  const [mobile, setMobile] = useState(false);
  const [dropdown, setDropdown] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  function closeMenus() {
    setMobile(false);
    setDropdown(false);
  }

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 40);
    }

    function onKeyDown(event) {
      if (event.key === "Escape") closeMenus();
    }

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <nav className="site-header" data-scrolled={scrolled} data-open={mobile} aria-label="Main navigation">
      <Link href="/" className="site-logo" onClick={closeMenus} aria-label="AlbionTheory home">
        <img src="/common/logo.webp" alt="AlbionTheory" width="50" height="50" /> <div className="logo-text">AlbionTheory</div>
      </Link>
      <button
        className="mobile-toggle"
        type="button"
        aria-label={mobile ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={mobile}
        aria-controls="mobile-navigation"
        onClick={() => setMobile(!mobile)}
      >
        <span /><span /><span />
      </button>
      <div id="mobile-navigation" className="site-navigation">
        <ul className="nav-links">
          <li><Link href="/#about-us" onClick={closeMenus}>ABOUT US</Link></li>
          <li className="services-menu">
            <button
              type="button"
              aria-expanded={dropdown}
              aria-controls="service-navigation"
              onClick={() => setDropdown(!dropdown)}
            >
              SERVICES <span aria-hidden="true">▼</span>
            </button>
            <ul id="service-navigation" className="service-links" hidden={!dropdown}>
              {services.map(([href, label]) => (
                <li key={href}>
                  <Link href={href} onClick={closeMenus} aria-current={pathname === href ? "page" : undefined}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </li>
          <li><Link href="/#case-study" onClick={closeMenus}>CASE STUDIES</Link></li>
          <li><Link href="/#portfolio" onClick={closeMenus}>PORTFOLIO</Link></li>
          <li><Link href="/careers" onClick={closeMenus} aria-current={pathname === "/careers" ? "page" : undefined}>CAREERS</Link></li>
        </ul>
        <Link href="/contact" className="nav-contact" onClick={closeMenus}>Contact Us</Link>
      </div>
    </nav>
  );
}
