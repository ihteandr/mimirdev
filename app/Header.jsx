"use client";
import { useEffect, useRef, useState } from "react";

export default function Header() {
  const [open, setOpen] = useState(false);
  const header = useRef(null);
  const toggle = useRef(null);
  useEffect(() => {
    if (!open) return;
    function closeOutside(event) {
      if (!header.current.contains(event.target)) setOpen(false);
    }
    function escape(event) {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current.focus();
      }
    }
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  return (
    <header
      ref={header}
      onClick={(event) => {
        if (event.target.closest("a")) setOpen(false);
      }}
    >
      <a className="brand" href="#top">
        <img src="/logo.svg" alt="" width="42" height="42" />
        MIMIR
      </a>
      <button
        className="toggle"
        aria-label="Меню"
        aria-expanded={open}
        ref={toggle}
        onClick={() => setOpen(!open)}
        aria-controls="nav"
      >
        <span></span>
      </button>
      <nav id="nav">
        <a href="#services">Услуги</a>
        <a href="#about">О нас</a>
        <a href="#process">Как мы работаем</a>
        <a className="outline" href="#contact">
          Обсудить проект ↗
        </a>
      </nav>
    </header>
  );
}
