# Voltrenia Tech (antes CloudShop AI)

Tienda e-commerce de tecnología con un asistente de IA basado en RAG. Proyecto académico / demostrativo de Elias Ravichagua Puccio.

> **Estado: infraestructura dada de baja (diciembre de 2026).**
> Se eliminaron todos los recursos de AWS para no generar costos. El código sigue funcionando en local con Docker y este documento explica qué hay que rehacer para volver a desplegarlo en la nube. Los enlaces públicos de la presentación (página, Grafana y Prometheus) ya no responden.

## Qué incluye

| Capa | Tecnología |
|---|---|
| Frontend | React + Vite, servido con Nginx |
| Backend | FastAPI, SQLAlchemy y Alembic |
| Base de datos | PostgreSQL 16 con la extensión pgvector |
| IA (RAG) | `gemini-embedding-001` (768 dimensiones), `gemini-3.5-flash-lite`, LangGraph (recuperar → generar), memoria de los últimos 10 mensajes e historial en la búsqueda |
| Observabilidad | Prometheus, Grafana, Loki y Alloy |
| Infraestructura | Terraform, Ansible, Docker Compose, GitHub Actions |
| Nube (cuando estaba activa) | AWS us-east-1: EC2, ECR, S3, SSM Parameter Store, IAM con OIDC |

No se entrenó ningún modelo: se usan modelos de Gemini ya entrenados.

## Estructura

```
backend/            API FastAPI, migraciones Alembic y scripts
frontend/           Aplicación React y nginx.conf
infra/terraform/    Recursos de AWS
infra/ansible/      Instalación de Docker en el servidor
infra/monitoring/   Configuración de Prometheus, Loki y Alloy
docker-compose.yaml       Entorno local
docker-compose.prod.yml   Entorno de producción (EC2)
.github/workflows/deploy.yml   Pipeline de despliegue (hoy solo manual)
docs/               Notas del catálogo y del checkout
```

## Ejecutar en local

Requisitos: Docker Desktop y una clave de Google AI (`GOOGLE_API_KEY`).

1. Crea un archivo `.env` en la raíz (está ignorado por git):

   ```env
   GOOGLE_API_KEY=tu_clave
   # Opcionales
   GRAFANA_SMTP_USER=
   GRAFANA_SMTP_PASSWORD=
   CHECKOUT_PUBLIC_URL=
   MERCADO_PAGO_ACCESS_TOKEN=
   MERCADO_PAGO_WEBHOOK_SECRET=
   ```

2. Levanta todo:

   ```bash
   docker compose up -d --build
   ```

   El backend ejecuta `alembic upgrade head` al arrancar: crea las tablas y carga el catálogo inicial.

3. Genera los embeddings de los productos (necesario para que el chat encuentre productos):

   ```bash
   docker exec cloudshop-backend python -m scripts.backfill_embeddings
   ```

| Servicio | URL local |
|---|---|
| Tienda | http://localhost:8080 |
| API (docs) | http://localhost:8001/docs |
| Prometheus | http://localhost:9090 |
| Grafana | http://localhost:3000 |

## Volver a desplegar en AWS

Lo que sigue es lo que hay que reconstruir. Los costos aproximados vienen de una EC2 t3.micro encendida, un disco de 30 GB y una IP elástica; conviene destruir todo de nuevo al terminar.

### 1. Cuenta y herramientas
- Cuenta de AWS con credenciales locales para Terraform (`aws configure`), más Terraform y Ansible.
- Repositorio en GitHub con Actions habilitado.

### 2. Crear la infraestructura con Terraform
Terraform define la VPC, la subred, el grupo de seguridad, la EC2, los repositorios ECR, los roles IAM, el proveedor OIDC de GitHub, los parámetros `database_url` y `jwt_secret_key`, el tema SNS y la alarma de CPU.

1. **Borra los archivos de estado locales** (`infra/terraform/terraform.tfstate*`): describen recursos que ya no existen y harían fallar el plan.
2. Crea `infra/terraform/terraform.tfvars` (ignorado por git) con `database_url` y `jwt_secret_key` nuevos. La URL apunta al contenedor: `postgresql://cloudshop:<clave>@postgres:5432/cloudshop`.
3. Revisa los valores fijos que dependen de la cuenta y la persona: la clave pública en `keypair.tf`, el correo de `sns.tf` y la condición del repositorio en `github-actions.tf` (`ERAVICHAGUA/cloudshop-ai`).
4. Ejecuta:

   ```bash
   cd infra/terraform
   terraform init
   terraform apply
   ```

### 3. Lo que Terraform NO crea
Estos elementos se hicieron a mano y hay que repetirlos:

- **Bucket S3 privado `cloudshop-deploy-config`**: el workflow sube ahí cada versión y la EC2 la descarga (Terraform solo da los permisos).
- **Parámetros de SSM** en `/cloudshop/dev/`: `google_api_key` (SecureString) y, opcionales, `checkout_public_url`, `mercado_pago_access_token`, `mercado_pago_webhook_secret`, `mercado_pago_test_mode`, `grafana_smtp_user` y `grafana_smtp_password` (SecureString).
- **Reglas del grupo de seguridad** para Grafana (3000) y Prometheus (9090): abrirlas solo a tu IP. Terraform solo abre 80 y 22. Si la web se sirve por HTTPS, también hace falta abrir 443.
- **HTTPS**: la página se servía por `https://<ip-con-guiones>.sslip.io`, pero esa configuración no está en este repositorio (se hizo en el servidor). Hay que volver a configurarla, por ejemplo con un proxy inverso con certificado automático delante del puerto 80.

### 4. Preparar el servidor
1. Actualiza la IP en `infra/ansible/inventory.ini` y la ruta de la clave privada. Instala Docker:

   ```bash
   ansible-playbook -i infra/ansible/inventory.ini infra/ansible/setup-docker.yml
   ```

2. En la EC2, el pipeline espera que **ya existan** estos elementos:
   - la red `cloudshop-network`,
   - el contenedor `cloudshop-postgres` en ejecución,
   - el volumen `ec2-user_grafana_data`, si se usa Grafana.

   Se crean copiando `docker-compose.prod.yml` e `infra/monitoring/` al servidor y ejecutando una primera vez:

   ```bash
   docker network create cloudshop-network
   docker volume create ec2-user_grafana_data
   docker compose -p cloudshop-production -f docker-compose.prod.yml up -d postgres
   ```

### 5. Ajustar y activar el pipeline
En `.github/workflows/deploy.yml` hay valores fijos de la cuenta anterior que hay que cambiar por los nuevos: `AWS_ACCOUNT_ID`, `INSTANCE_ID`, `role-to-assume` y `S3_BUCKET`.
También `docker-compose.prod.yml` usa el id de cuenta en la ruta de las imágenes de ECR.

El disparo automático está quitado a propósito. Para reactivarlo, agrega de nuevo en `on:`:

```yaml
on:
  push:
    branches: [main]
  workflow_dispatch:
```

Después lanza el workflow. Construye las imágenes, las sube a ECR, copia la configuración a S3 y ordena el despliegue por SSM.

### 6. Restaurar los datos (opcional)
Existió un respaldo local (carpeta `docs/respaldo-aws/`, no incluida en el repositorio porque contiene datos de usuarios):

- `db.sql` / `db.dump`: base de datos. Restáurala **antes** de arrancar el backend, con la base vacía:

  ```bash
  docker exec -i cloudshop-postgres psql -U cloudshop -d cloudshop < db.sql
  ```

- `grafana.tgz`: dashboards y alertas de Grafana:

  ```bash
  docker run --rm -v ec2-user_grafana_data:/d -v "$PWD":/b alpine tar xzf /b/grafana.tgz -C /d
  ```

Sin el respaldo, las migraciones recrean el catálogo (89 productos) y hay que volver a generar los embeddings (paso 3 de la sección local). Los dashboards de Grafana habría que rehacerlos.

### 7. Verificar
- `GET /health` del backend y `GET /api/products/` devuelven datos.
- En Prometheus, **Status → Target health** muestra `cloudshop-backend` y `prometheus` en UP.
- En Grafana: fuentes de datos Prometheus y Loki, y las 3 alertas (alta tasa de errores HTTP, alta latencia p95 y backend no disponible).

## Seguridad: pendientes antes de volver a publicarlo

- La contraseña de PostgreSQL está escrita en `docker-compose.prod.yml` y `docker-compose.yaml`, y la `JWT_SECRET_KEY` de desarrollo en `docker-compose.yaml`. Como el repositorio es público, **cámbialas** y léelas desde variables o SSM.
- El grupo de seguridad de Terraform abre SSH (22) a todo internet: restríngelo a tu IP o usa solo Session Manager.
- Si alguna clave (Google, Mercado Pago, SMTP) se llegó a compartir, genera una nueva.
- Mantén Grafana y Prometheus abiertos solo a tu IP.

## Alcance futuro de la IA

Implementado: búsqueda semántica con pgvector, flujo RAG con LangGraph, memoria de conversación, búsqueda que considera el historial y sugerencia de añadir al carrito.

Pendiente: respuestas con citas de la fuente, abstención por umbral de relevancia, ingesta de documentos (políticas y manuales), agente con herramientas (por ejemplo, estado de pedidos), recomendaciones y evaluación de la calidad de la IA.
