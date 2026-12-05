const featuredCategories = [
  { label: "Procesadores", mark: "CPU" },
  { label: "Tarjetas gráficas", mark: "GPU" },
  { label: "Memoria RAM", mark: "RAM" },
  { label: "Almacenamiento", mark: "SSD" },
  { label: "Audio", mark: "♪" },
  { label: "Periféricos", mark: "⌨" },
];

export default function CategoryShowcase({ onSelect }) {
  return (
    <section className="category-showcase" id="categorias" aria-labelledby="category-heading">
      <h2 id="category-heading">Compra por categoría</h2>
      <div className="category-showcase-grid">
        {featuredCategories.map(({ label, mark }) => (
          <a key={label} href="#productos" onClick={() => onSelect(label)}>
            <span className="category-mark" aria-hidden="true">{mark}</span>
            <strong>{label}</strong>
            <span className="category-arrow" aria-hidden="true">↗</span>
          </a>
        ))}
      </div>
    </section>
  );
}
