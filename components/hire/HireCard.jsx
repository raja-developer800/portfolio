export default function HireCard({ icon: Icon, title, text, className = "", children }) {
  return (
    <article className={`flex min-w-0 flex-col rounded-3xl border border-border bg-card/85 p-5 sm:p-8 ${className}`}>
      <div className="flex items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-border bg-accent text-foreground">
          <Icon size={20} aria-hidden="true" />
        </span>
        <h3 className="text-xl font-semibold text-foreground">{title}</h3>
      </div>
      <p className="mt-4 text-base leading-relaxed text-muted-foreground">{text}</p>
      {children}
    </article>
  );
}

export const field =
  "w-full rounded-xl border border-border bg-background px-4 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";
const button =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground disabled:cursor-default disabled:opacity-60";
export const solid = `${button} bg-primary text-primary-foreground transition-opacity hover:opacity-85`;
export const outline = `${button} border border-border text-foreground transition-colors hover:bg-accent`;
