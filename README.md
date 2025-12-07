# Aplicación ToDo List - Arquitectura Serverless en AWS

**Proyecto Académico de Cloud Computing - UDEA 2025**

## Descripción General

Aplicación completa de gestión de tareas (ToDo List) con arquitectura serverless en AWS, incluyendo frontend React moderno, backend Lambda, infraestructura como código, containerización con Docker y documentación técnica completa.

## Estructura del Proyecto

```
todolist-app-completo/
├── frontend/                          # Frontend React (React 19 + Vite + Tailwind CSS 4)
│   ├── client/
│   │   ├── src/
│   │   │   ├── pages/
│   │   │   │   ├── Home.tsx          # Página principal con CRUD completo
│   │   │   │   └── NotFound.tsx      # Página 404
│   │   │   ├── components/
│   │   │   │   ├── ui/               # 50+ componentes shadcn/ui
│   │   │   │   ├── ErrorBoundary.tsx
│   │   │   │   └── otros
│   │   │   ├── contexts/
│   │   │   │   └── ThemeContext.tsx  # Tema claro/oscuro
│   │   │   ├── App.tsx               # Componente raíz
│   │   │   ├── main.tsx              # Punto de entrada
│   │   │   └── index.css             # Estilos Tailwind
│   │   ├── public/                   # Activos estáticos
│   │   └── index.html
│   ├── server/                       # Servidor Express (producción)
│   ├── package.json
│   ├── pnpm-lock.yaml
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── tailwind.config.ts
│   ├── postcss.config.js
│   ├── FRONTEND_README.md
│   └── dist/                         # Build compilado
│
├── backend/                          # Backend Serverless (AWS Lambda + Python)
│   ├── handler.py                    # Función Lambda con CRUD completo
│   ├── serverless.yml                # Infraestructura como Código (IaC)
│   ├── requirements.txt              # Dependencias Python
│   ├── package.json                  # Scripts npm
│   ├── .env.example                  # Variables de entorno
│   ├── .gitignore
│   ├── README.md
│   └── docs/                         # Documentación técnica
│       ├── ARQUITECTURA.md
│       ├── GUIA_DESPLIEGUE.md
│       ├── COSTOS.md
│       └── DIAGRAMA_ARQUITECTURA.md
│
├── docker/                           # Containerización
│   ├── Dockerfile.backend            # Imagen Python para Lambda local
│   ├── Dockerfile.frontend           # Imagen Node.js multi-etapa para React
│   ├── docker-compose.yml            # Orquestación de servicios locales
│   └── init-localstack.sh            # Script de inicialización
│
├── docs/                             # Documentación completa
│   ├── PROYECTO_RESUMEN.md           # Resumen ejecutivo
│   ├── VERIFICACION_PROYECTO.md      # Checklist de verificación
│   ├── ARQUITECTURA.md               # Documento técnico detallado
│   ├── GUIA_DESPLIEGUE.md            # Paso a paso para AWS
│   ├── COSTOS.md                     # Análisis económico
│   └── DIAGRAMA_ARQUITECTURA.md      # Diagramas Mermaid
│
└── README.md                         # Este archivo
```

## Inicio Rápido

### Requisitos Previos

- Docker y Docker Compose
- AWS CLI v2
- Serverless Framework CLI
- Node.js 22+
- pnpm 10+
- Python 3.11+

### Desarrollo Local

```bash
# 1. Navegar a la carpeta docker
cd docker

# 2. Iniciar servicios locales
docker-compose up -d

# 3. Acceder a la aplicación
# Frontend: http://localhost:3000
# API: http://localhost:3001/todos
# LocalStack: http://localhost:4566
```

### Despliegue en AWS

```bash
# 1. Configurar credenciales AWS
aws configure

# 2. Desplegar infraestructura
cd backend
serverless deploy --stage prod --region us-east-1

# 3. Construir y subir frontend
cd ../frontend
pnpm build
aws s3 sync dist/ s3://todolist-frontend-prod-123456789/ --delete

# 4. Acceder a la aplicación en producción
# URL: http://todolist-frontend-prod-123456789.s3-website-us-east-1.amazonaws.com
```

## Características Principales

### Frontend
- ✅ Interfaz moderna y responsiva
- ✅ CRUD completo de tareas
- ✅ Búsqueda en tiempo real
- ✅ Filtros (Todas, Activas, Completadas)
- ✅ Indicador de progreso circular
- ✅ Tema claro/oscuro
- ✅ Animaciones suaves
- ✅ Validación de entrada

### Backend
- ✅ 5 endpoints REST funcionales
- ✅ Validación robusta de datos
- ✅ Manejo de errores
- ✅ Integración DynamoDB
- ✅ CORS configurado
- ✅ Timestamps ISO 8601

### Infraestructura
- ✅ AWS Lambda (compute serverless)
- ✅ API Gateway (exposición HTTP)
- ✅ DynamoDB (base de datos NoSQL)
- ✅ S3 (almacenamiento frontend)
- ✅ VPC (red privada virtual)
- ✅ EC2 t2.micro (requisito académico)
- ✅ CloudWatch (monitoreo)
- ✅ Roles IAM (seguridad)

## Endpoints de la API

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/todos` | Obtener todas las tareas |
| POST | `/todos` | Crear nueva tarea |
| GET | `/todos/{id}` | Obtener tarea específica |
| PUT | `/todos/{id}` | Actualizar tarea |
| DELETE | `/todos/{id}` | Eliminar tarea |

## Análisis de Costos

Para el caso de uso académico (10 consultas/día, 3 días/mes):

**Costo Mensual: $0.00 USD**

Todos los servicios están cubiertos por la capa gratuita de AWS.

Ver `docs/COSTOS.md` para análisis detallado.

## Tecnologías Utilizadas

| Capa | Tecnología | Versión |
|------|-----------|---------|
| Frontend | React | 19.0.0 |
| Build | Vite | 7.1.7 |
| Estilos | Tailwind CSS | 4.1.14 |
| Backend | Python | 3.11 |
| Compute | AWS Lambda | - |
| Base de Datos | DynamoDB | - |
| Almacenamiento | S3 | - |
| API | API Gateway | - |
| Red | VPC | - |
| IaC | Serverless Framework | 3.38.0 |
| Contenedores | Docker | - |

## Documentación

Toda la documentación técnica se encuentra en la carpeta `docs/`:

- **PROYECTO_RESUMEN.md** - Resumen ejecutivo del proyecto
- **VERIFICACION_PROYECTO.md** - Checklist de verificación completo
- **ARQUITECTURA.md** - Descripción técnica detallada
- **GUIA_DESPLIEGUE.md** - Guía paso a paso para despliegue en AWS
- **COSTOS.md** - Análisis económico y estimaciones
- **DIAGRAMA_ARQUITECTURA.md** - Diagramas de arquitectura en Mermaid

## Requisitos Académicos Cumplidos

### Módulo 2: Infraestructura
- ✅ Instancia EC2 t2.micro
- ✅ VPC con subred pública
- ✅ Bucket S3 para frontend
- ✅ Roles IAM con seguridad

### Módulo 3: Serverless
- ✅ Función Lambda conectada a API Gateway
- ✅ Flujo completo: formulario → API → DynamoDB → respuesta
- ✅ 5 endpoints REST funcionales

### Módulo 4: Monitoreo y Costos
- ✅ CloudWatch configurado
- ✅ Estimación: $0.00/mes (capa gratuita)
- ✅ Análisis de escalabilidad

## Seguridad

- ✅ Roles IAM con principio de menor privilegio
- ✅ CORS configurado
- ✅ Validación entrada cliente y servidor
- ✅ Encriptación en reposo (DynamoDB)
- ✅ HTTPS/TLS en tránsito

## Escalabilidad

- ✅ Lambda escala automáticamente
- ✅ DynamoDB bajo demanda
- ✅ S3 sin límites de almacenamiento
- ✅ API Gateway maneja concurrencia automática

## Próximos Pasos

1. **Autenticación:** Integrar AWS Cognito o Auth0
2. **Mejoras UI:** Agregar temas adicionales, drag-and-drop
3. **Notificaciones:** Implementar SNS para alertas
4. **Analytics:** Agregar Kinesis para tracking
5. **CI/CD:** Configurar GitHub Actions o CodePipeline
6. **Optimización:** Implementar CloudFront para CDN
7. **Escalado:** Multi-región con Route 53

## Soporte y Contacto

- **Proyecto:** Cloud Computing - UDEA 2025
- **Fecha:** Diciembre 2025
- **Documentación:** Ver archivos en `docs/`
- **Código:** Ver carpetas `frontend/` y `backend/`

## Licencia

MIT

---

**Proyecto completado exitosamente con arquitectura serverless, infraestructura como código, containerización y documentación técnica completa.**
