export default function SectionHeading({ title, children }) {
  return (
    <div className="mb-10 max-w-2xl">
      <h2 className="font-display text-2xl leading-tight text-foreground sm:text-3xl md:text-4xl">
        {title}
      </h2>
      {children && (
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">{children}</p>
      )}
    </div>
  );
}
