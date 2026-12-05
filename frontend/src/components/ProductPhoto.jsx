export default function ProductPhoto({ image, name, eager = false }) {
  if (!image) return <span className="product-placeholder" aria-hidden="true">⌘</span>;

  const loading = eager ? "eager" : "lazy";
  if (typeof image === "string") {
    return <img className="product-photo" src={image} alt={name} loading={loading} />;
  }

  return (
    <div className="product-reference-tile">
      <img
        className="product-reference-image"
        src={image.src}
        alt={name}
        style={{
          "--product-sheet-scale": `${image.grid * 100}%`,
          left: `${image.column * -100}%`,
          top: `${image.row * -100}%`,
        }}
        loading={loading}
      />
    </div>
  );
}
