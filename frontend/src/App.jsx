import { useEffect, useMemo, useState } from "react";
import { getProducts } from "./services/api";
import { useCart } from "./hooks/useCart";
import { useAuth } from "./hooks/useAuth";
import { productImages, productCategories, categoryList } from "./data/products";
import { mobileDetails } from "./data/mobileDetails";
import { wirelessDetails } from "./data/wirelessDetails";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Benefits from "./components/Benefits";
import CategoryShowcase from "./components/CategoryShowcase";
import LandingHighlights from "./components/LandingHighlights";
import ProductCatalog from "./components/ProductCatalog";
import ProductModal from "./components/ProductModal";
import CartPanel from "./components/CartPanel";
import CheckoutPanel from "./components/CheckoutPanel";
import ChatWidget from "./components/ChatWidget";
import AuthModal from "./components/AuthModal";
import About from "./components/About";
import AboutPage from "./components/AboutPage";
import Footer from "./components/Footer";
import "./App.css";
import "./Voltrenia.css";
import "./Landing.css";

const catalogPriority = new Set([...Object.keys(mobileDetails), ...Object.keys(wirelessDetails)]);

function normalizeSearch(value) {
  return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").trim();
}

function getCheckoutLocation() {
  const params = new URLSearchParams(window.location.search);
  const orderId = params.get("checkout_order");
  return { orderId, open: Boolean(orderId || params.has("checkout")) };
}

function App() {
  const path = window.location.pathname.replace(/\/$/, "") || "/";
  const isCatalog = path === "/productos";
  const isCategories = path === "/categorias";
  const isAbout = path === "/nosotros";
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [priceFilter, setPriceFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState(() => {
    const category = new URLSearchParams(window.location.search).get("categoria");
    return isCatalog && categoryList.includes(category) ? category : "Todas";
  });
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [checkoutLocation, setCheckoutLocation] = useState(getCheckoutLocation);
  const [chatOpen, setChatOpen] = useState(false);

  const cart = useCart();
  const auth = useAuth();

  function openCheckout() {
    const url = new URL(window.location.href);
    url.hash = "";
    url.searchParams.set("checkout", "1");
    window.history.pushState(null, "", url);
    setCheckoutLocation(getCheckoutLocation());
    cart.setShowCart(false);
    window.scrollTo(0, 0);
  }

  function closeCheckout() {
    const url = new URL(window.location.href);
    for (const key of [
      "checkout", "checkout_order", "collection_id", "collection_status", "payment_id", "status",
      "external_reference", "payment_type", "merchant_order_id", "preference_id", "site_id",
      "processing_mode", "merchant_account_id",
    ]) url.searchParams.delete(key);
    window.history.replaceState(null, "", url);
    setCheckoutLocation(getCheckoutLocation());
  }

  useEffect(() => {
    function syncLocation() {
      setCheckoutLocation(getCheckoutLocation());
    }
    window.addEventListener("popstate", syncLocation);
    return () => window.removeEventListener("popstate", syncLocation);
  }, []);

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

  useEffect(() => {
    document.title = {
      "/productos": "Productos | Voltrenia Tech",
      "/categorias": "Categorías | Voltrenia Tech",
      "/nosotros": "Nosotros | Voltrenia Tech",
    }[path] ?? "Voltrenia Tech | Componentes y tecnología";
    if (isCatalog && window.location.hash === "#buscar-productos") {
      document.getElementById("buscar-productos")?.focus();
    }
  }, [isCatalog, path]);

  const filteredProducts = useMemo(() => {
    const term = normalizeSearch(search);
    return products.filter((product) => {
      const price = Number(product.price);

      const matchesSearch =
        normalizeSearch(product.name).includes(term) ||
        normalizeSearch(product.description ?? "").includes(term);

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
    }).sort((left, right) =>
      Number(catalogPriority.has(right.name)) - Number(catalogPriority.has(left.name)),
    );
  }, [products, search, priceFilter, categoryFilter]);

  if (checkoutLocation.open) {
    return (
      <div className="store">
        <CheckoutPanel
          cart={cart}
          auth={auth}
          orderId={checkoutLocation.orderId}
          onExit={closeCheckout}
          onComplete={(items) => {
            cart.removePurchasedItems(items);
            closeCheckout();
            getProducts().then(setProducts).catch(() => {});
          }}
        />
        {auth.showAuth && <AuthModal auth={auth} />}
      </div>
    );
  }

  return (
    <div className="store storefront">
      <Navbar
        path={path}
        currentUser={auth.currentUser}
        sessionLoading={auth.sessionLoading}
        onLogout={auth.logout}
        onOpenLogin={() => auth.openAuth("login")}
        cartCount={cart.cartCount}
        onOpenCart={() => cart.setShowCart(true)}
      />

      <main>
        {isCatalog ? (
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
          productCategories={productCategories}
          cart={cart.cart}
          imageMap={productImages}
          onViewDetails={setSelectedProduct}
          onAddToCart={cart.addToCart}
          />
        ) : isCategories ? (
          <div className="landing-market category-directory-page">
            <CategoryShowcase products={products} expanded />
          </div>
        ) : isAbout ? (
          <AboutPage products={products} />
        ) : (
          <>
            <div className="landing-opening">
              <Hero />
              <Benefits onOpenChat={() => setChatOpen(true)} />
            </div>
            <div className="landing-market">
              <CategoryShowcase products={products} />
              <LandingHighlights
                products={products}
                cart={cart.cart}
                onViewDetails={setSelectedProduct}
                onAddToCart={cart.addToCart}
              />
            </div>
            <About
              currentUser={auth.currentUser}
              onOpenChat={() => setChatOpen(true)}
              onOpenRegister={() => auth.openAuth("register")}
            />
          </>
        )}
      </main>

      <Footer
        onOpenChat={() => setChatOpen(true)}
        onOpenCart={() => cart.setShowCart(true)}
        onOpenLogin={() => auth.openAuth("login")}
        currentUser={auth.currentUser}
      />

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
          onCheckout={openCheckout}
          onClose={() => cart.setShowCart(false)}
          onUpdateQuantity={cart.updateQuantity}
          onRemove={cart.removeFromCart}
        />
      )}

      <ChatWidget
        open={chatOpen}
        onToggle={() => setChatOpen((open) => !open)}
        products={products}
        onAddToCart={cart.addToCart}
        onOpenCart={() => cart.setShowCart(true)}
      />
    </div>
  );
}

export default App;
