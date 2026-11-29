"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { trackAnalyticsEvent } from "@/lib/analytics";
import { methodProgress, methodStep } from "./journey";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
const ramp = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
const byId = (id: string) => document.getElementById(id);

/** Scroll-driven DOM effects of the home: smooth scroll, method steps, drill, receipt and timer. */
export function RuaEffects() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = reduce ? null : new Lenis({ lerp: 0.12, smoothWheel: true, autoRaf: true, anchors: { offset: -88, duration: 1.1 } });

    const track = byId("rua-track");
    const sticky = byId("rua-method-stick");
    const panel = byId("rua-method-panel");
    const counter = byId("rua-method-counter");
    const header = document.querySelector<HTMLElement>("[data-rua-root] > header");
    const step = byId("rua-step");
    const segs = Array.from(byId("rua-segs")?.children ?? []);
    const phases = Array.from(byId("rua-phases")?.children ?? []);
    const receipt = byId("rua-receipt");
    const drill = byId("rua-drill");
    const drillG = byId("rua-drill-g");
    const hole = byId("rua-hole");
    const dust = byId("rua-dust");
    const frameG = byId("rua-frame");
    const bit = byId("rua-bit");
    const rings = byId("rua-rings");
    const chain = Array.from(byId("rua-chain")?.querySelectorAll("span") ?? []);
    let lastStep = -1;
    let methodReported = false;

    function measureMethod() {
      if (!track || !panel || !counter) return;
      const inset = Math.ceil((header?.getBoundingClientRect().bottom ?? 76) + 12);
      // The counter is out of flow in the static layout, but its measured height is still available.
      const expandedHeight = panel.getBoundingClientRect().height +
        (track.dataset.scroll === "true" ? 0 : counter.getBoundingClientRect().height);
      const fits = !reduce && expandedHeight <= window.innerHeight - inset - 24;
      track.style.setProperty("--method-top", `${inset}px`);
      track.dataset.inset = String(inset);
      track.dataset.scroll = String(fits);
      lastStep = -1;
    }
    measureMethod();
    const methodResize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measureMethod);
    [panel, counter, header].forEach((el) => { if (el) methodResize?.observe(el); });
    window.addEventListener("resize", measureMethod);

    function method() {
      if (!track || !step || !phases.length) return;
      const r = track.getBoundingClientRect();
      const pinned = track.dataset.scroll === "true";
      const p = methodProgress(r.top, r.height, window.innerHeight, pinned ? sticky?.offsetHeight : undefined, Number(track.dataset.inset));
      const n = pinned ? methodStep(p, phases.length) : phases.length;
      if (p >= 1 && !methodReported) {
        methodReported = true;
        trackAnalyticsEvent({ eventName: "home_method_complete" });
      }
      if (n === lastStep) return;
      lastStep = n;
      step.textContent = String(n);
      segs.forEach((seg, i) => seg.setAttribute("data-on", String(i < n)));
      phases.forEach((li, i) => li.setAttribute("data-state", !pinned || i === n - 1 ? "on" : i < n - 1 ? "done" : "off"));
    }

    function printReceipt() {
      if (!receipt) return;
      // Lines are re-queried each frame: switching plans remounts them.
      const lines = receipt.querySelectorAll<HTMLElement>("[data-rua-line]");
      const r = receipt.getBoundingClientRect();
      const p = clamp((window.innerHeight * 0.9 - r.top) / (r.height * 0.85));
      lines.forEach((line, i) => line.setAttribute("data-ink", String(p > ((i + 0.5) / lines.length) * 0.9)));
    }

    function drillScene(t: number) {
      if (!drill || !drillG || !hole || !dust || !frameG || !bit || !rings) return;
      const r = drill.getBoundingClientRect();
      const d = reduce ? 1 : clamp((window.innerHeight * 0.95 - r.top) / (window.innerHeight * 0.8));
      const approach = smooth(ramp(d, 0, 0.32));
      const drilling = ramp(d, 0.32, 0.55);
      const retreat = smooth(ramp(d, 0.55, 0.72));
      const hang = ramp(d, 0.72, 1);
      const working = drilling > 0 && drilling < 1;
      const shake = working && !reduce ? Math.sin(t * 60) * 1.2 : 0;
      drillG.setAttribute("transform", `translate(${(lerp(-150, 0, approach) - retreat * 230).toFixed(1)} ${shake.toFixed(1)})`);
      drillG.setAttribute("opacity", (1 - retreat).toFixed(2));
      bit.setAttribute("stroke-dashoffset", (drilling * 120 + (working ? t * 40 : 0)).toFixed(1));
      hole.setAttribute("r", (drilling * 6).toFixed(2));
      dust.setAttribute("opacity", (drilling > 0 && retreat < 1 ? (1 - retreat) * Math.min(1, drilling * 3) : 0).toFixed(2));
      const drop = 1 - smooth(clamp(hang * 1.6));
      const swing = hang > 0 && !reduce ? Math.sin(hang * 18) * (1 - hang) * 7 : 0;
      frameG.setAttribute("opacity", hang > 0 ? "1" : "0");
      frameG.setAttribute("transform", `translate(0 ${(-drop * 140).toFixed(1)}) rotate(${swing.toFixed(2)} 384 120)`);
      rings.setAttribute("opacity", hang > 0.6 ? (reduce ? "1" : (0.5 + 0.5 * Math.sin(t * 8)).toFixed(2)) : "0");
      const steps = [approach > 0.9, drilling > 0.6, hang > 0.5, hang > 0.85];
      chain.forEach((c, i) => c.setAttribute("data-on", String(steps[i])));
    }

    // pilares: entram de 01 a 04, de cima para baixo, conforme a rolagem
    const floorsEl = byId("rua-floors");
    const floors = Array.from(floorsEl?.children ?? []) as HTMLElement[];
    let shown = 0;
    let floorsIO: IntersectionObserver | null = null;
    if (floorsEl && !reduce && "IntersectionObserver" in window) {
      floorsEl.setAttribute("data-reveal", "true");
      floors.forEach((li) => li.setAttribute("data-in", "false"));
      floorsIO = new IntersectionObserver((entries) => {
        const last = Math.max(-1, ...entries.filter((e) => e.isIntersecting).map((e) => floors.indexOf(e.target as HTMLElement)));
        // nunca mostra um pilar antes do anterior: revela até o último visível, em sequência
        for (let i = shown; i <= last; i++) {
          floors[i].style.transitionDelay = `${(i - shown) * 140}ms`;
          floors[i].setAttribute("data-in", "true");
          floorsIO?.unobserve(floors[i]);
        }
        shown = Math.max(shown, last + 1);
      }, { threshold: 0.4, rootMargin: "0px 0px -8% 0px" });
      floors.forEach((li) => floorsIO!.observe(li));
    }

    let raf = 0;
    const loop = (ms: number) => {
      method();
      printReceipt();
      drillScene(ms / 1000);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const started = Date.now();
    const timerEl = byId("rua-timer");
    const timer = setInterval(() => {
      if (!timerEl) return;
      const secs = Math.floor((Date.now() - started) / 1000);
      timerEl.textContent = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`;
    }, 1000);

    return () => {
      cancelAnimationFrame(raf);
      clearInterval(timer);
      floorsIO?.disconnect();
      methodResize?.disconnect();
      window.removeEventListener("resize", measureMethod);
      track?.removeAttribute("data-scroll");
      track?.removeAttribute("data-inset");
      track?.style.removeProperty("--method-top");
      lenis?.destroy();
    };
  }, []);

  return null;
}
