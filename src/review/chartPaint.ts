// Resolve SVG and legend paint in the final HTML, including inherited variables.
export function readPaint(doc: Document) {
  const nodes = doc.querySelectorAll(
    "svg :is(rect,path,circle,line,polyline,polygon,ellipse,text,stop,use),.px-wordcloud text,.swatch,[class*=legend] i,[class*=legend] span,[class*=heatmap] td,[class*=delta]",
  );
  return Array.from(nodes, (node) => {
    const style = doc.defaultView!.getComputedStyle(node);
    return [
      node.tagName,
      node.getAttribute("aria-label"),
      node.textContent?.trim(),
      style.fill,
      style.stroke,
      style.strokeDasharray,
      style.fillOpacity,
      style.strokeOpacity,
      style.opacity,
      style.stopColor,
      style.stopOpacity,
      style.strokeWidth,
      style.color,
      style.backgroundColor,
      style.backgroundImage,
    ];
  });
}
