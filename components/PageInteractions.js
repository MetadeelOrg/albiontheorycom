"use client";

import { useEffect, useRef } from "react";

function installSlider(section, render, slideCount, options = {}) {
  let index = 0;
  let touchStart = null;
  const move = (next) => {
    index = (next + slideCount) % slideCount;
    render(index);
  };

  const tap = (event) => {
    const button = event.target.closest("button");
    if (!button || !section.contains(button)) return;

    const label = button.getAttribute("aria-label") || "";
    const dot = button.closest(".slick-dots");
    if (dot) move(Array.from(dot.querySelectorAll("button")).indexOf(button));
    else if (label.startsWith("Go to slide ")) move(Number(label.slice(12)) - 1);
    else if (button.matches(".slick-prev")) move(index - 1);
    else if (button.matches(".slick-next")) move(index + 1);
  };

  const onTouchStart = (event) => { touchStart = event.changedTouches[0]; };
  const onTouchEnd = (event) => {
    if (!touchStart) return;
    const touch = event.changedTouches[0];
    const delta = touch.clientX - touchStart.clientX;
    if (Math.abs(delta) > 45 && Math.abs(delta) > Math.abs(touch.clientY - touchStart.clientY)) {
      move(index + (delta < 0 ? 1 : -1));
    }
    touchStart = null;
  };

  const resize = new ResizeObserver(() => render(index));
  resize.observe(section);
  section.addEventListener("click", tap);
  section.addEventListener("touchstart", onTouchStart, { passive: true });
  section.addEventListener("touchend", onTouchEnd, { passive: true });

  const interval = options.autoplay ? setInterval(() => {
    if (!document.hidden && !section.matches(":hover, :focus-within") &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches) move(index + 1);
  }, 5000) : null;

  render(index);
  return () => {
    resize.disconnect();
    clearInterval(interval);
    section.removeEventListener("click", tap);
    section.removeEventListener("touchstart", onTouchStart);
    section.removeEventListener("touchend", onTouchEnd);
  };
}

function installSlickSlider(slider) {
  const list = slider.querySelector(".slick-list");
  const track = slider.querySelector(".slick-track");
  const slides = Array.from(track.children);
  const original = slides.filter((slide) => !slide.classList.contains("slick-cloned"));
  const buttons = Array.from(slider.querySelectorAll(".slick-dots li"));
  const centered = original[0]?.classList.contains("slick-center") ?? false;
  const padding = centered ? Number.parseFloat(list.style.paddingRight) || 0 : 0;
  const count = slides.filter((slide) => slide.classList.contains("slick-active")).length;
  const desktopSlides = slider.classList.contains("portfolioin-slider") ? 3 : Math.max(1, count);

  track.style.left = "0";
  track.style.transition = "transform 400ms ease";

  return installSlider(slider, (index) => {
    const desktop = window.innerWidth >= 768;
    const visible = desktop ? desktopSlides : 1;
    const inset = desktop ? padding : 0;
    list.style.padding = `0 ${inset}px`;
    const width = Math.max(0, list.clientWidth - 2 * inset) / visible;
    const current = slides.indexOf(original[index]);
    const firstVisible = current - (centered && desktop ? Math.floor(visible / 2) : 0);

    track.style.width = `${width * slides.length}px`;
    track.style.transform = `translate3d(${-firstVisible * width}px, 0, 0)`;
    for (const [position, slide] of slides.entries()) {
      const active = position >= firstVisible && position < firstVisible + visible;
      slide.style.width = `${width}px`;
      slide.classList.toggle("slick-active", active);
      slide.classList.toggle("slick-current", position === current);
      slide.classList.toggle("slick-center", centered && position === current);
      slide.setAttribute("aria-hidden", String(!active));
      slide.inert = !active;
    }
    for (const [position, dot] of buttons.entries()) {
      dot.classList.toggle("slick-active", position === index);
    }
  }, original.length, { autoplay: slider.classList.contains("portfolioin-slider") });
}

function installCaseStudies(section) {
  const track = section.firstElementChild;
  const buttons = Array.from(section.querySelectorAll('button[aria-label^="Go to slide "]'));
  return installSlider(section, (index) => {
    track.style.transform = `translateX(-${index * 100}%)`;
    for (const [position, button] of buttons.entries()) {
      const active = position === index;
      button.setAttribute("aria-pressed", String(active));
      button.firstElementChild.className = active
        ? "rounded-full transition-all bg-[#ff8600] w-[30px] h-[3px]"
        : "rounded-full transition-all bg-[#676E73] w-[10px] h-[3px]";
      track.children[position].inert = !active;
    }
  }, buttons.length);
}

function installTestimonials(section) {
  const track = section.querySelector(".swiper-wrapper");
  const counter = section.querySelector(".custom-arrows-wrapper > span");
  const slides = Array.from(track.children);
  track.style.transition = "transform 400ms ease";

  return installSlider(section, (index) => {
    track.style.transform = `translateX(-${index * 100}%)`;
    counter.textContent = `${index + 1}/${slides.length}`;
    for (const [position, slide] of slides.entries()) {
      slide.inert = position !== index;
    }
  }, slides.length);
}

function toggleAccordion(root, button) {
  const targetId = button.getAttribute("aria-controls");
  const group = targetId.replace(/\d+$/, "");
  const expanding = button.getAttribute("aria-expanded") !== "true";

  for (const control of root.querySelectorAll(`button[aria-controls^="${group}"]`)) {
    const expanded = control === button && expanding;
    const panel = document.getElementById(control.getAttribute("aria-controls"));
    control.setAttribute("aria-expanded", String(expanded));
    panel?.classList.toggle("hidden", !expanded);
    const icon = control.querySelector("svg, img");
    icon?.classList.toggle("rotate-180", expanded);
    icon?.classList.toggle("rotate-0", !expanded);
  }
}

export default function PageInteractions({ markup }) {
  const host = useRef(null);

  useEffect(() => {
    const root = host.current;
    const cleanups = [];
    for (const slider of root.querySelectorAll(".slick-slider")) {
      cleanups.push(installSlickSlider(slider));
    }
    for (const button of root.querySelectorAll('button[aria-label="Go to slide 1"]')) {
      cleanups.push(installCaseStudies(button.parentElement.parentElement));
    }
    for (const slider of root.querySelectorAll(".testimonial-slider")) {
      cleanups.push(installTestimonials(slider.parentElement));
    }

    function onClick(event) {
      const button = event.target.closest("button[data-scroll], button[aria-controls]");
      if (!button) return;
      if (button.dataset.scroll) {
        document.querySelector(button.dataset.scroll)?.scrollIntoView({ behavior: "smooth" });
        return;
      }
      if (/^(faq|team)-panel-\d+$/.test(button.getAttribute("aria-controls"))) {
        toggleAccordion(root, button);
      }
    }

    const submissionIds = new WeakMap();
    const pendingForms = new WeakSet();

    function onInput(event) {
      if (event.target.form) submissionIds.delete(event.target.form);
    }

    async function onSubmit(event) {
      const form = event.target;
      if (!(form instanceof HTMLFormElement)) return;
      event.preventDefault();
      const alert = form.querySelector("#form-alert") || root.querySelector("#form-alert");
      const kind = form.dataset.submission;

      if (kind) {
        if (pendingForms.has(form)) return;

        const button = form.querySelector('button[type="submit"]');
        const data = new FormData(form);
        const cv = data.get("cv");
        alert.classList.remove("d-none", "hidden");
        if (cv instanceof File && cv.size > 3 * 1024 * 1024) {
          alert.textContent = "The CV must be 3 MB or smaller.";
          return;
        }

        const id = submissionIds.get(form) ?? crypto.randomUUID();
        submissionIds.set(form, id);
        data.set("submission_id", id);
        data.set("kind", kind);
        pendingForms.add(form);
        button.disabled = true;
        alert.textContent = "Saving your submission...";

        try {
          const response = await fetch(form.action, { method: "POST", body: data });
          const result = await response.json();
          if (!response.ok || !result.success) {
            alert.textContent = result.error || "We could not save your submission. Please try again.";
            return;
          }
          alert.textContent = kind === "career" ? "Application received." : "Message received.";
          if (submissionIds.get(form) === id) {
            form.reset();
            submissionIds.delete(form);
          }
        } catch {
          alert.textContent = "We could not save your submission. Please try again.";
        } finally {
          pendingForms.delete(form);
          button.disabled = false;
        }
        return;
      }

      if (alert) {
        alert.textContent = "Demo submitted locally. Your message was not sent.";
        alert.classList.remove("d-none", "hidden");
        alert.setAttribute("role", "status");
      }
      form.reset();
    }

    root.addEventListener("click", onClick);
    root.addEventListener("input", onInput);
    root.addEventListener("submit", onSubmit);
    return () => {
      for (const cleanup of cleanups) cleanup();
      root.removeEventListener("click", onClick);
      root.removeEventListener("input", onInput);
      root.removeEventListener("submit", onSubmit);
    };
  }, [markup]);

  return <div className="page-template" ref={host} dangerouslySetInnerHTML={{ __html: markup }} />;
}
