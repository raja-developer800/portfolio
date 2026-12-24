"use client";

import React, { useEffect, useState } from "react";

/**
 * Rotating typing effect with blinking caret.
 * Respects prefers-reduced-motion (shows first word, no typing).
 */
export default function TypingText({
  words = [],
  typeSpeed = 70,
  deleteSpeed = 38,
  pause = 1600,
  className = "",
}) {
  const [text, setText] = useState("");
  const [index, setIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    if (mq.matches) setText(words[0] || "");
  }, [words]);

  useEffect(() => {
    if (reduced || words.length === 0) return;
    const word = words[index % words.length];
    let delay = deleting ? deleteSpeed : typeSpeed;
    if (!deleting && text === word) delay = pause;
    if (deleting && text === "") delay = 350;

    const timer = setTimeout(() => {
      if (!deleting && text === word) {
        setDeleting(true);
      } else if (deleting && text === "") {
        setDeleting(false);
        setIndex((i) => (i + 1) % words.length);
      } else {
        setText(word.slice(0, text.length + (deleting ? -1 : 1)));
      }
    }, delay);
    return () => clearTimeout(timer);
  }, [text, deleting, index, words, typeSpeed, deleteSpeed, pause, reduced]);

  return (
    <span className={className} aria-label={words.join(", ")}>
      <span aria-hidden="true">{text}</span>
      <span
        aria-hidden="true"
        className="typing-caret ml-1 inline-block h-[1em] w-[2px] translate-y-[0.15em] bg-current"
      />
    </span>
  );
}
