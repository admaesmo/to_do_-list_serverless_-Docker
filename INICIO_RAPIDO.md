# Inicio Rápido - Aplicación ToDo List Serverless

## 🚀 En 5 Minutos

### Opción 1: Desarrollo Local con Docker (recomendado)

```bash
# 1. Navegar a la carpeta docker
cd docker

# 2. Iniciar servicios mínimos (API + DynamoDB)
docker compose up -d backend dynamodb-local

# Opcional: agregar LocalStack (S3, etc.)
# docker compose up -d

# 3. Abrir navegador
# Frontend (si lo levantas en Docker): http://localhost:3000
# API: http://localhost:3001/todos
```

### Opción 2: Despliegue en AWS

```bash
# 1. Configurar AWS
aws configure  # us-east-1

# 2. Desplegar backend
cd backend
serverless deploy --stage prod --region us-east-1

# 3. Construir frontend
cd ../frontend
pnpm install
pnpm build

# 4. Subir a S3 (usa el bucket que devuelva serverless)
aws s3 sync dist/public s3://todolist-frontend-prod-123456789/ --delete

# 5. Acceder
# URL: http://<tu-bucket>.s3-website-us-east-1.amazonaws.com
```

## 🗂️ Estructura de carpetas

```
.
├── backend/               # Lambda + Python + DynamoDB
├── docker/                # Docker Compose + Dockerfiles
├── docs/                  # Documentación técnica
├── frontend/              # React + Vite + Tailwind CSS
└── README.md
```

## ✅ Verificación rápida

```bash
# Obtener tareas
curl http://localhost:3001/todos

# Crear tarea
curl -X POST http://localhost:3001/todos \
  -H "Content-Type: application/json" \
  -d '{"text": "Mi primera tarea"}'
```

## 🛠️ Solución de problemas

- Docker no inicia:
  ```bash
  docker compose down
  docker compose up -d --build
  ```
- API no responde:
  ```bash
  docker compose logs backend
  ```
- Frontend no carga:
  ```bash
  docker compose logs frontend
  ```

## 📚 Documentación

- `README.md` (general)
- `docs/` (arquitectura, despliegue, costos, diagramas)

## 🔒 Requisitos

- Docker y Docker Compose
- AWS CLI v2, Serverless Framework CLI (para AWS)
- Node.js 22+, pnpm 10+, Python 3.11+
