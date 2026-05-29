"use client";
import { useEffect, useState } from "react";

export function DebugMeasure() {
  const [info, setInfo] = useState("measuring…");
  useEffect(() => {
    const t = setTimeout(() => {
      const pick = (sel: string) => {
        const el = document.querySelector(sel) as HTMLElement | null;
        if (!el) return `${sel}: NOT FOUND`;
        const r = el.getBoundingClientRect();
        return `${sel}: left=${Math.round(r.left)} right=${Math.round(r.right)} w=${Math.round(r.width)}`;
      };
      setInfo(
        [
          `viewport=${window.innerWidth}`,
          pick("main"),
          pick("aside"),
          pick("[data-dbg='root']"),
          pick("[data-dbg='card']"),
          pick("[data-dbg='toolbar']"),
          pick("[data-dbg='add']"),
        ].join(" | ")
      );
    }, 500);
    return () => clearTimeout(t);
  }, []);
  return (
    <div style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 9999, background: "black", color: "lime", fontSize: 12, padding: 4, fontFamily: "monospace" }}>
      {info}
    </div>
  );
}
