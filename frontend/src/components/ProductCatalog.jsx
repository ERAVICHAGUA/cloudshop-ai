import ProductCard from "./ProductCard";

function ProductCatalog({
  filteredProducts,
  loading,
  error,
  search,
  setSearch,
  priceFilter,
  setPriceFilter,
  categoryFilter,
  setCategoryFilter,
  categories,
  productCategories,
  cart,
  imageMap,
  onViewDetails,
  onAddToCart,
}) {
  return (
    <section className="products-section" id="productos">
      <div className="catalog-cover">
        <img className="catalog-cover-photo" src="/products/portada-componentes.jpg" alt="" loading="lazy" decoding="async" />
        <div>
          <h2>Componentes y tecnología</h2>
          <p>Procesadores, memorias, gráficas y más para armar o mejorar tu equipo.</p>
        </div>
      </div>

      <div className="catalog-toolbar">
        <div className="search-bar">
          <span>⌕</span>
          <input
            type="search"
            aria-label="Buscar productos"
            placeholder="Buscar productos..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <span className="product-counter" aria-live="polite">{filteredProducts.length} productos</span>
      </div>

      <div className="category-filters">
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            className={categoryFilter === category ? "active" : ""}
            onClick={() => setCategoryFilter(category)}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="price-filters">
        <button
          className={priceFilter === "all" ? "active" : ""}
          onClick={() => setPriceFilter("all")}
        >
          Todos
        </button>

        <button
          className={priceFilter === "low" ? "active" : ""}
          onClick={() => setPriceFilter("low")}
        >
          Menos de S/ 100
        </button>

        <button
          className={priceFilter === "medium" ? "active" : ""}
          onClick={() => setPriceFilter("medium")}
        >
          S/ 100 - S/ 500
        </button>

        <button
          className={priceFilter === "high" ? "active" : ""}
          onClick={() => setPriceFilter("high")}
        >
          Más de S/ 500
        </button>
      </div>

      {loading && <p className="state-message">Cargando productos...</p>}

      {error && (
        <p className="state-message error">
          No pudimos cargar los productos: {error}
        </p>
      )}

      {!loading && !error && filteredProducts.length === 0 && (
        <p className="state-message">
          No encontramos productos con esa búsqueda.
        </p>
      )}

      {!loading && !error && (
        <div className="product-grid">
          {filteredProducts.map((product) => {
            const inCart = cart.find((item) => item.id === product.id);

            return (
              <ProductCard
                key={product.id}
                product={product}
                image={imageMap[product.name]}
                category={productCategories[product.name]}
                cartQuantity={inCart?.quantity ?? 0}
                onViewDetails={onViewDetails}
                onAddToCart={onAddToCart}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}

export default ProductCatalog;
