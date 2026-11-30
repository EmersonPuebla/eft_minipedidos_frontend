# MiniPedidos Frontend (Angular)

Frontend de la EFT: login con Keycloak, panel de pedidos y administración Kafka.

## Requisitos

- Node 20+ y pnpm
- Backend en `http://localhost:8080`
- Keycloak en `http://localhost:8180` con el realm `minipedidos`

## Infraestructura

Desde la raíz del repositorio backend:

```bash
docker compose -f docker-compose-eft.yml up -d
```

Keycloak queda en <http://localhost:8180> (`admin` / `admin`).
Usuario de prueba: `admin` / `admin` (rol `ADMIN`) o `estudiante` / `estudiante`.

## Ejecutar

```bash
pnpm install
pnpm start
```

Abrir <http://localhost:4200>. El proxy de desarrollo envía `/api` a `http://localhost:8080`.

## Build

```bash
pnpm build
```

Salida en `dist/frontend/browser`.

## Rutas

| Ruta | Descripción |
|---|---|
| `/login` | Inicio de sesión con Keycloak |
| `/panel` | Pedidos, métricas, DLQ, PostgreSQL y eventos SSE |
| `/admin` | Tópicos, retención, brokers y consumer lag |

## Flujo de autenticación

1. Angular inicializa `keycloak-js` (Authorization Code + PKCE).
2. El interceptor agrega `Authorization: Bearer <token>` a cada llamada.
3. Spring Security valida la firma con la JWKS del realm y mapea `realm_access.roles`.
4. Las escrituras y `/api/admin/**` exigen JWT; las lecturas siguen públicas.

## Variables

La URL de Keycloak está en `src/app/auth/keycloak.service.ts`. Para otro entorno, cámbiala ahí o pásala por `environment`.
