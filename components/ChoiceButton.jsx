export default function ChoiceButton({ selected, tone = "coral", className = "", ...props }) {
  return (
    <button
      type="button"
      data-tone={tone}
      aria-pressed={selected}
      className={`min-h-11 cursor-pointer rounded-full border-2 px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground ${
        selected
          ? "border-tone bg-tone text-background"
          : "border-tone/45 bg-background/60 text-foreground hover:border-tone hover:bg-tone/15"
      } ${className}`}
      {...props}
    />
  );
}
