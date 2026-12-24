// SkillCard.jsx

/**
 * @typedef {{ name: string, icon: any, category: string, color: string, details: string, gradient: string }} SkillItem
 */

export function renderSkillToImage(skill) {
  return new Promise((resolve) => {
    const W = 700;
    const H = 850; // Height-ah konjam increase pannirukaen details kaaga

    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    // 1. Background - Premium Dark Zinc/Slate/Stone
    ctx.fillStyle = skill.color;

    // Rounded Card logic
    const r = 80;
    ctx.beginPath();
    ctx.roundRect(0, 0, W, H, r);
    ctx.fill();

    // 2. Custom Gradient Overlay (Top-left glow)
    const overlayGrd = ctx.createLinearGradient(0, 0, W, H);
    overlayGrd.addColorStop(
      0,
      skill.gradient.includes("zinc")
        ? "rgba(161,161,170,0.1)"
        : "rgba(255,255,255,0.05)",
    );
    overlayGrd.addColorStop(1, "transparent");
    ctx.fillStyle = overlayGrd;
    ctx.fill();

    // 3. Category Badge
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    const badgeW = ctx.measureText(skill.category.toUpperCase()).width + 60;
    ctx.beginPath();
    ctx.roundRect(50, 50, badgeW + 40, 50, 25);
    ctx.fill();

    ctx.fillStyle = "rgba(255,255,255,0.6)";
    ctx.font = "bold 20px ui-monospace, monospace";
    ctx.textAlign = "left";
    ctx.fillText(skill.category.toUpperCase(), 80, 82);

    // 4. Icon Rendering (Using Emoji for Canvas stability, but with glow)
    ctx.shadowBlur = 30;
    ctx.shadowColor = "rgba(0,0,0,0.5)";
    ctx.font = "180px serif";
    ctx.textAlign = "center";
    ctx.fillText(skill.icon, W / 2, H / 2 - 60);
    ctx.shadowBlur = 0; // Reset shadow

    // 5. Skill Name
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 64px Inter, sans-serif";
    ctx.fillText(skill.name, W / 2, H / 2 + 120);

    // 6. Sub-details (The "Stack details" you asked for)
    ctx.fillStyle = "rgba(255,255,255,0.4)";
    ctx.font = "32px Inter, sans-serif";
    ctx.fillText(skill.details, W / 2, H / 2 + 190);

    // 7. Bottom Decorative Line
    const lineGrd = ctx.createLinearGradient(W * 0.2, 0, W * 0.8, 0);
    lineGrd.addColorStop(0, "transparent");
    lineGrd.addColorStop(0.5, "rgba(255,255,255,0.2)");
    lineGrd.addColorStop(1, "transparent");
    ctx.fillStyle = lineGrd;
    ctx.fillRect(W * 0.2, H - 100, W * 0.6, 2);

    resolve(canvas.toDataURL("image/png"));
  });
}

export async function buildGalleryItems(skills) {
  const results = await Promise.all(
    skills.map(async (skill) => ({
      image: await renderSkillToImage(skill),
      text: skill.name,
    })),
  );
  return results;
}
