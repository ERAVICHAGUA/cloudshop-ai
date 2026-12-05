# Checkout de CloudShop

El carrito usa Mercado Pago Checkout Pro para pagos en soles. El comprador completa la entrega, revisa el resumen en CloudShop y elige tarjeta o Yape en la página de Mercado Pago, según los medios disponibles para su cuenta e importe. Cuando la pasarela está deshabilitada, el modo demo permite completar una simulación con campos de ejemplo y ver la confirmación. La simulación se ejecuta en el navegador y conserva el carrito.

## Configuración de prueba

Configura estas variables en el entorno del backend o en el `.env` local ignorado por Git.

- `CHECKOUT_PUBLIC_URL` contiene el origen HTTPS público de la tienda, sin rutas.
- `MERCADO_PAGO_ACCESS_TOKEN` contiene el token de prueba de la cuenta vendedora.
- `MERCADO_PAGO_WEBHOOK_SECRET` contiene la clave de firma de la aplicación.
- `MERCADO_PAGO_TEST_MODE=true` selecciona el entorno de prueba. Es el valor predeterminado.

En la aplicación de Mercado Pago, activa el evento Pagos en `/api/checkout/mercado-pago/webhook` bajo el mismo origen HTTPS. Aplica la migración con `alembic upgrade head` y ejecuta una compra con la cuenta de comprador de prueba. El pedido se confirma mediante el evento firmado y la consulta al proveedor. Las compras de prueba conservan el stock.

Para activar en EC2, sirve CloudShop bajo HTTPS e inyecta las variables desde un almacén de secretos en el proceso de despliegue. La URL HTTP actual por IP no sirve como retorno de producción. Cambia a credenciales de producción y a `MERCADO_PAGO_TEST_MODE=false` después de verificar el flujo de prueba.

Los checkouts de producción reservan stock durante 30 minutos. Si llega una aprobación tardía y el stock se agotó, el pedido queda en `paid_review` para conciliarlo con el vendedor. El backend registra el identificador del pedido en su log.
