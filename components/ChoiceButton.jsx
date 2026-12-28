export default function ChoiceButton({ selected, className = "", ...props }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={`min-h-11 cursor-pointer rounded-full border px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground ${
        selected
          ? "pill border-foreground bg-foreground text-background"
          : "border-border bg-card/70 text-foreground hover:border-foreground/40 hover:bg-accent"
      } ${className}`}
      {...props}
    />
  );
}
