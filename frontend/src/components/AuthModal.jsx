function AuthModal({ auth }) {
  const {
    authMode,
    authEmail,
    setAuthEmail,
    authPassword,
    setAuthPassword,
    authFullName,
    setAuthFullName,
    authConfirmPassword,
    setAuthConfirmPassword,
    authError,
    authSuccess,
    authLoading,
    showAuthPassword,
    setShowAuthPassword,
    closeAuthModal,
    switchAuthMode,
    handleAuthSubmit,
  } = auth;

  return (
    <div className="auth-overlay" onClick={closeAuthModal}>
      <div
        className="auth-modal"
        role="dialog"
        aria-modal="true"
        aria-label={
          authMode === "login"
            ? "Iniciar sesión en Voltrenia Tech"
            : "Crear cuenta en Voltrenia Tech"
        }
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="auth-close"
          onClick={closeAuthModal}
          aria-label="Cerrar"
        >
          ✕
        </button>

        <div className="auth-header">
          <img className="auth-logo" src="/voltrenia-icon.svg" width="48" height="48" alt="" />

          <h2>
            {authMode === "login" ? "Bienvenido a Voltrenia Tech" : "Crea tu cuenta"}
          </h2>

          <p>
            {authMode === "login"
              ? "Inicia sesión para continuar disfrutando de nuestra tienda tecnológica."
              : "Regístrate y comienza a descubrir nuestra tienda tecnológica."}
          </p>
        </div>

        <form className="auth-form" onSubmit={handleAuthSubmit}>
          {authMode === "register" && (
            <>
              <label htmlFor="auth-full-name">Nombre completo</label>

              <input
                id="auth-full-name"
                type="text"
                placeholder="Ingresa tu nombre completo"
                value={authFullName}
                onChange={(event) => setAuthFullName(event.target.value)}
                autoComplete="name"
                minLength={2}
                maxLength={150}
                required
              />
            </>
          )}

          <label htmlFor="auth-email">Correo electrónico</label>

          <input
            id="auth-email"
            type="email"
            placeholder="correo@ejemplo.com"
            value={authEmail}
            onChange={(event) => setAuthEmail(event.target.value)}
            autoComplete="email"
            required
          />

          <label htmlFor="auth-password">Contraseña</label>

          <div className="auth-password-field">
            <input
              id="auth-password"
              type={showAuthPassword ? "text" : "password"}
              placeholder="Ingresa tu contraseña"
              value={authPassword}
              onChange={(event) => setAuthPassword(event.target.value)}
              autoComplete={authMode === "login" ? "current-password" : "new-password"}
              minLength={authMode === "register" ? 8 : undefined}
              required
            />

            <button
              type="button"
              className="auth-password-toggle"
              onClick={() => setShowAuthPassword((value) => !value)}
              aria-label={showAuthPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
            >
              {showAuthPassword ? "Ocultar" : "Mostrar"}
            </button>
          </div>

          {authMode === "register" && (
            <>
              <label htmlFor="auth-confirm-password">Confirmar contraseña</label>

              <input
                id="auth-confirm-password"
                type={showAuthPassword ? "text" : "password"}
                placeholder="Repite tu contraseña"
                value={authConfirmPassword}
                onChange={(event) => setAuthConfirmPassword(event.target.value)}
                autoComplete="new-password"
                minLength={8}
                required
              />
            </>
          )}

          {authError && (
            <p className="auth-error" role="alert">
              {authError}
            </p>
          )}

          {authSuccess && (
            <p className="auth-success" role="status">
              {authSuccess}
            </p>
          )}

          <button type="submit" className="auth-submit" disabled={authLoading}>
            {authLoading
              ? authMode === "login"
                ? "Iniciando sesión..."
                : "Creando cuenta..."
              : authMode === "login"
              ? "Iniciar sesión"
              : "Crear cuenta"}
          </button>
        </form>

        <div className="auth-footer">
          <span>
            {authMode === "login"
              ? "¿Aún no tienes una cuenta?"
              : "¿Ya tienes una cuenta?"}
          </span>

          <button
            type="button"
            className="auth-switch"
            onClick={() => switchAuthMode(authMode === "login" ? "register" : "login")}
          >
            {authMode === "login" ? "Crear cuenta" : "Iniciar sesión"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default AuthModal;
