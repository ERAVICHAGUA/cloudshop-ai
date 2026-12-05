import { useEffect, useState } from "react";
import { getCurrentUser, loginUser, registerUser } from "../services/api";

function readStoredToken() {
  try {
    return localStorage.getItem("cloudshop-token") || null;
  } catch {
    return null;
  }
}

export function useAuth() {
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authFullName, setAuthFullName] = useState("");
  const [authConfirmPassword, setAuthConfirmPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authSuccess, setAuthSuccess] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [showAuthPassword, setShowAuthPassword] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [authToken, setAuthToken] = useState(readStoredToken);
  const [sessionLoading, setSessionLoading] = useState(() => Boolean(readStoredToken()));

  function openAuth(mode = "login") {
    setAuthMode(mode);
    setAuthError("");
    setAuthSuccess("");
    setShowAuth(true);
  }

  function closeAuthModal() {
    setShowAuth(false);
    setAuthError("");
    setAuthSuccess("");
    setAuthPassword("");
    setAuthConfirmPassword("");
    setAuthFullName("");
    setShowAuthPassword(false);
  }

  function switchAuthMode(mode) {
    setAuthMode(mode);
    setAuthError("");
    setAuthSuccess("");
    setAuthPassword("");
    setAuthConfirmPassword("");
    setShowAuthPassword(false);
  }

  function logout() {
    setCurrentUser(null);
    setAuthToken(null);
    setAuthEmail("");
    setAuthPassword("");
    setAuthError("");
    setShowAuth(false);

    try {
      localStorage.removeItem("cloudshop-token");
    } catch {
      // localStorage unavailable; nothing to clean up
    }
  }

  useEffect(() => {
    if (!authToken) return;

    let cancelled = false;

    getCurrentUser(authToken)
      .then((user) => {
        if (!cancelled) setCurrentUser(user);
      })
      .catch(() => {
        if (!cancelled) {
          setAuthToken(null);
          try {
            localStorage.removeItem("cloudshop-token");
          } catch {
            // localStorage unavailable; nothing to clean up
          }
        }
      })
      .finally(() => {
        if (!cancelled) setSessionLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!showAuth) return;

    document.body.style.overflow = "hidden";

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        closeAuthModal();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [showAuth]);

  function validateAuthForm() {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (authMode === "register" && authFullName.trim().length < 2) {
      return "El nombre completo debe tener al menos 2 caracteres.";
    }

    if (!emailPattern.test(authEmail.trim())) {
      return "Ingresa un correo electrónico válido.";
    }

    if (authMode === "register" && authPassword.length < 8) {
      return "La contraseña debe tener al menos 8 caracteres.";
    }

    if (authMode === "register" && authPassword !== authConfirmPassword) {
      return "Las contraseñas no coinciden.";
    }

    return "";
  }

  async function handleAuthSubmit(event) {
    event.preventDefault();

    if (authLoading) return;

    const validationError = validateAuthForm();

    if (validationError) {
      setAuthError(validationError);
      setAuthSuccess("");
      return;
    }

    setAuthError("");
    setAuthSuccess("");
    setAuthLoading(true);

    try {
      if (authMode === "register") {
        await registerUser({
          full_name: authFullName.trim(),
          email: authEmail.trim(),
          password: authPassword,
        });

        setAuthSuccess("Cuenta creada correctamente. Ahora puedes iniciar sesión.");
        setAuthPassword("");
        setAuthConfirmPassword("");
        setAuthFullName("");
        setAuthMode("login");
      } else {
        const result = await loginUser(authEmail.trim(), authPassword);
        const user = await getCurrentUser(result.access_token);

        try {
          localStorage.setItem("cloudshop-token", result.access_token);
        } catch {
          // localStorage unavailable; session just won't persist across reloads
        }

        setAuthToken(result.access_token);
        setCurrentUser(user);
        setAuthPassword("");
        closeAuthModal();
      }
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  }

  return {
    showAuth,
    authMode,
    authEmail,
    authPassword,
    authFullName,
    authConfirmPassword,
    authError,
    authSuccess,
    authLoading,
    showAuthPassword,
    currentUser,
    authToken,
    sessionLoading,
    setAuthEmail,
    setAuthPassword,
    setAuthFullName,
    setAuthConfirmPassword,
    setShowAuthPassword,
    openAuth,
    closeAuthModal,
    switchAuthMode,
    handleAuthSubmit,
    logout,
  };
}
