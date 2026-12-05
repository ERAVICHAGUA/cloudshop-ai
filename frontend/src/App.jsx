import { useEffect, useMemo, useState } from "react";
import { getProducts } from "./services/api";
import { useCart } from "./hooks/useCart";
import { useAuth } from "./hooks/useAuth";
import { productImages, productCategories, categoryList } from "./data/products";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Benefits from "./components/Benefits";
import ProductCatalog from "./components/ProductCatalog";
import ProductModal from "./components/ProductModal";
import CartPanel from "./components/CartPanel";
import ChatWidget from "./components/ChatWidget";
import AuthModal from "./components/AuthModal";
import About from "./components/About";
import Footer from "./components/Footer";
import "./App.css";

function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [priceFilter, setPriceFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("Todas");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [checkoutOrder, setCheckoutOrder] = useState(() => new URLSearchParams(window.location.search).get("checkout_order"));

  const cart = useCart(Boolean(checkoutOrder));
  const auth = useAuth();

  function dismissCheckoutOrder() {
    if (!checkoutOrder) return;
    const url = new URL(window.location.href);
    for (const key of [
      "checkout_order", "collection_id", "collection_status", "payment_id", "status",
      "external_reference", "payment_type", "merchant_order_id", "preference_id", "site_id",
      "processing_mode", "merchant_account_id",
    ]) url.searchParams.delete(key);
    window.history.replaceState(null, "", url);
    setCheckoutOrder(null);
  }

  useEffect(() => {
    async function loadProducts() {
      try {
        const data = await getProducts();
        setProducts(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const term = search.toLowerCase().trim();
      const price = Number(product.price);

      const matchesSearch =
        product.name.toLowerCase().includes(term) ||
        (product.description || "").toLowerCase().includes(term);

      let matchesPrice = true;

      if (priceFilter === "low") {
        matchesPrice = price < 100;
      } else if (priceFilter === "medium") {
        matchesPrice = price >= 100 && price <= 500;
      } else if (priceFilter === "high") {
        matchesPrice = price > 500;
      }

      const matchesCategory =
        categoryFilter === "Todas" ||
        productCategories[product.name] === categoryFilter;

      return matchesSearch && matchesPrice && matchesCategory;
    });
  }, [products, search, priceFilter, categoryFilter]);

  return (
    <div className="store">
      <div className="announcement">
        Tecnología para cada momento de tu día
      </div>

      <Navbar
        currentUser={auth.currentUser}
        sessionLoading={auth.sessionLoading}
        onLogout={auth.logout}
        onOpenLogin={() => auth.openAuth("login")}
        cartCount={cart.cartCount}
        onOpenCart={() => cart.setShowCart(true)}
      />

      <main>
        <Hero />
        <Benefits />

        <ProductCatalog
          filteredProducts={filteredProducts}
          loading={loading}
          error={error}
          search={search}
          setSearch={setSearch}
          priceFilter={priceFilter}
          setPriceFilter={setPriceFilter}
          categoryFilter={categoryFilter}
          setCategoryFilter={setCategoryFilter}
          categories={categoryList}
          cart={cart.cart}
          imageMap={productImages}
          onViewDetails={setSelectedProduct}
          onAddToCart={cart.addToCart}
        />

        <About />
      </main>

      <Footer />

      {auth.showAuth && <AuthModal auth={auth} />}

      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          image={productImages[selectedProduct.name]}
          cartQuantity={
            cart.cart.find((item) => item.id === selectedProduct.id)?.quantity ?? 0
          }
          onClose={() => setSelectedProduct(null)}
          onAddToCart={() => {
            cart.addToCart(selectedProduct);
            setSelectedProduct(null);
            cart.setShowCart(true);
          }}
        />
      )}

      {cart.showCart && (
        <CartPanel
          cart={cart.cart}
          cartCount={cart.cartCount}
          cartTotal={cart.cartTotal}
          auth={auth}
          orderId={checkoutOrder}
          onDismissOrder={dismissCheckoutOrder}
          onCompleteOrder={(items) => {
            cart.removePurchasedItems(items);
            dismissCheckoutOrder();
            getProducts().then(setProducts).catch(() => {});
          }}
          onClose={() => cart.setShowCart(false)}
          onUpdateQuantity={cart.updateQuantity}
          onRemove={cart.removeFromCart}
        />
      )}

      <ChatWidget />
    </div>
  );
}

export default App;
