export default function ChoiceButton({ selected, tone = "hand", className = "", ...props }) {
  const on = tone === "ai" ? "border-ai text-ai bg-ai/10" : "border-hand text-hand bg-hand/10";
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={`min-h-11 cursor-pointer rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground ${
        selected ? on : "border-border text-foreground hover:bg-accent"
      } ${className}`}
      {...props}
    />
  );
}
