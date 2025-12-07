# Aplicación ToDo List Serverless - Documentación Completa

## Descripción General

Esta es una aplicación web de gestión de tareas (ToDo List) construida con una arquitectura **serverless** en AWS. El proyecto demuestra la implementación de todos los conceptos clave de Cloud Computing, incluyendo infraestructura como código (IaC), funciones serverless, almacenamiento, bases de datos NoSQL, redes y seguridad.

### Características Principales

- **Frontend estático**: Interfaz React moderna alojada en Amazon S3
- **Backend serverless**: Funciones AWS Lambda conectadas a API Gateway
- **Base de datos**: Amazon DynamoDB para almacenamiento de tareas
- **Infraestructura**: VPC, subnets públicas, Internet Gateway, EC2 (mínimo)
- **Seguridad**: Roles IAM con principio de menor privilegio
- **Monitoreo**: CloudWatch para métricas y logs
- **Desarrollo local**: Docker Compose con LocalStack para emular AWS

## Arquitectura

```
┌─────────────────────────────────────────────────────────────────┐
│                         Internet                                │
└────────────────────────────┬────────────────────────────────────┘
                             │
                    ┌────────▼────────┐
                    │   Route 53      │
                    │  (Dominio DNS)  │
                    └────────┬────────┘
                             │
                    ┌────────▼────────────────┐
                    │   CloudFront (CDN)      │
                    │  (Distribución estática)│
                    └────────┬────────────────┘
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
   ┌────▼────┐         ┌─────▼──────┐      ┌─────▼──────┐
   │ S3       │         │ API        │      │ Lambda     │
   │ Frontend │         │ Gateway    │      │ Functions  │
   │ (React)  │         │            │      │            │
   └──────────┘         └─────┬──────┘      └─────┬──────┘
                              │                   │
                              └───────────┬───────┘
                                          │
                              ┌───────────▼──────────┐
                              │    DynamoDB          │
                              │  (Tareas - NoSQL)    │
                              └──────────────────────┘
        
        ┌──────────────────────────────────────────┐
        │         VPC (10.0.0.0/16)               │
        │  ┌──────────────────────────────────┐   │
        │  │  Subred Pública (10.0.1.0/24)    │   │
        │  │  ┌────────────────────────────┐  │   │
        │  │  │  EC2 Instance (t2.micro)   │  │   │
        │  │  │  (Apagada - Requisito)     │  │   │
        │  │  └────────────────────────────┘  │   │
        │  └──────────────────────────────────┘   │
        │  ┌──────────────────────────────────┐   │
        │  │  Internet Gateway                │   │
        │  └──────────────────────────────────┘   │
        └──────────────────────────────────────────┘
```

## Stack Tecnológico

| Componente | Tecnología | Propósito |
|-----------|-----------|----------|
| Frontend | React 19 + Vite + Tailwind CSS | Interfaz de usuario estática |
| Backend | AWS Lambda + Python 3.11 | Funciones serverless |
| API | API Gateway | Exposición de endpoints HTTP |
| Base de Datos | DynamoDB | Almacenamiento NoSQL de tareas |
| Almacenamiento | S3 | Hosting del frontend estático |
| Infraestructura | VPC, Subnets, IGW, EC2 | Red y recursos de cómputo |
| IaC | Serverless Framework | Definición de infraestructura |
| Desarrollo Local | Docker Compose + LocalStack | Emulación de AWS |
| Monitoreo | CloudWatch | Logs y métricas |

## Requisitos Previos

### Para Desarrollo Local

- Docker y Docker Compose instalados
- Node.js 22+ y pnpm
- Python 3.11+
- AWS CLI v2 (opcional, para despliegue en AWS)
- Serverless Framework CLI

### Para Despliegue en AWS

- Cuenta de AWS activa
- Credenciales de AWS configuradas (`~/.aws/credentials`)
- Permisos IAM suficientes para crear recursos (Lambda, DynamoDB, S3, VPC, EC2, etc.)

## Instalación y Configuración

### 1. Clonar el Repositorio

```bash
git clone <repository-url>
cd serverless-todolist
```

### 2. Configurar Variables de Entorno

```bash
cp .env.example .env
# Editar .env con tus valores
```

### 3. Desarrollo Local con Docker Compose

#### Iniciar los servicios

```bash
cd docker
docker-compose up -d
```

Esto iniciará:
- **LocalStack** (emulación de AWS) en `http://localhost:4566`
- **Backend** (API) en `http://localhost:3001`
- **Frontend** en `http://localhost:3000`
- **DynamoDB Local** en `http://localhost:8000`

#### Verificar que los servicios están corriendo

```bash
docker-compose ps
```

#### Ver logs

```bash
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f localstack
```

#### Detener los servicios

```bash
docker-compose down
```

### 4. Acceder a la Aplicación

- **Frontend**: http://localhost:3000
- **API Backend**: http://localhost:3001/todos
- **LocalStack Dashboard**: http://localhost:4566

## Uso de la Aplicación

### Endpoints de la API

#### Obtener todas las tareas
```bash
GET /todos
```

**Respuesta:**
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "text": "Comprar leche",
    "checked": false,
    "createdAt": "2025-12-06T17:45:00.000000",
    "updatedAt": "2025-12-06T17:45:00.000000"
  }
]
```

#### Crear una nueva tarea
```bash
POST /todos
Content-Type: application/json

{
  "text": "Comprar leche"
}
```

**Respuesta:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "text": "Comprar leche",
  "checked": false,
  "createdAt": "2025-12-06T17:45:00.000000",
  "updatedAt": "2025-12-06T17:45:00.000000"
}
```

#### Obtener una tarea específica
```bash
GET /todos/{id}
```

#### Actualizar una tarea
```bash
PUT /todos/{id}
Content-Type: application/json

{
  "text": "Comprar leche desnatada",
  "checked": true
}
```

#### Eliminar una tarea
```bash
DELETE /todos/{id}
```

## Despliegue en AWS

### 1. Instalar Serverless Framework

```bash
npm install -g serverless
```

### 2. Configurar Credenciales de AWS

```bash
serverless config credentials --provider aws --key YOUR_KEY --secret YOUR_SECRET
```

O configurar manualmente en `~/.aws/credentials`:
```
[default]
aws_access_key_id = YOUR_KEY
aws_secret_access_key = YOUR_SECRET
```

### 3. Desplegar la Infraestructura

```bash
# Desde el directorio raíz del proyecto
serverless deploy --stage prod --region us-east-1
```

### 4. Desplegar el Frontend

```bash
cd todolist-frontend

# Construir la aplicación
pnpm build

# Subir a S3 (reemplazar con tu bucket)
aws s3 sync dist/ s3://todolist-frontend-prod-123456789/ --delete
```

### 5. Configurar CloudFront (Opcional)

Para mejorar el rendimiento y la disponibilidad global:

```bash
aws cloudfront create-distribution \
  --origin-domain-name todolist-frontend-prod-123456789.s3.amazonaws.com \
  --default-root-object index.html
```

## Monitoreo y Observabilidad

### CloudWatch Logs

Ver logs de la función Lambda:
```bash
aws logs tail /aws/lambda/todolist-serverless-app-prod-api --follow
```

### CloudWatch Metrics

Monitorear métricas en la consola de AWS:
1. Ir a CloudWatch → Dashboards
2. Crear un dashboard personalizado
3. Agregar métricas de Lambda, DynamoDB y API Gateway

### Estimación de Costos

Con el uso especificado (máximo 10 consultas/día durante 3 días al mes):

| Servicio | Estimación Mensual |
|----------|------------------|
| Lambda | $0.00 (dentro de capa gratuita) |
| DynamoDB | $0.00 (modo bajo demanda, bajo uso) |
| S3 | $0.00 (almacenamiento mínimo) |
| API Gateway | $0.00 (dentro de capa gratuita) |
| EC2 | $0.00 (t2.micro, capa gratuita) |
| **Total** | **$0.00** |

**Nota**: La capa gratuita de AWS cubre ampliamente este caso de uso académico.

## Estructura del Proyecto

```
serverless-todolist/
├── handler.py                 # Función Lambda (backend)
├── serverless.yml            # Configuración de infraestructura (IaC)
├── requirements.txt          # Dependencias de Python
├── .env.example              # Variables de entorno de ejemplo
├── README.md                 # Este archivo
├── docker/
│   ├── Dockerfile.backend    # Imagen Docker del backend
│   ├── Dockerfile.frontend   # Imagen Docker del frontend
│   ├── docker-compose.yml    # Orquestación de servicios
│   └── init-localstack.sh    # Script de inicialización
├── docs/
│   ├── ARQUITECTURA.md       # Diagrama y descripción de arquitectura
│   ├── GUIA_DESPLIEGUE.md    # Guía paso a paso de despliegue
│   └── COSTOS.md             # Análisis de costos
└── todolist-frontend/        # Aplicación React (frontend)
    ├── client/
    │   ├── src/
    │   │   ├── pages/        # Componentes de páginas
    │   │   ├── components/   # Componentes reutilizables
    │   │   ├── App.tsx       # Componente raíz
    │   │   └── index.css     # Estilos globales
    │   └── index.html        # HTML principal
    ├── package.json
    └── pnpm-lock.yaml
```

## Buenas Prácticas Implementadas

### Seguridad

- **Principio de Menor Privilegio**: Roles IAM con permisos específicos
- **CORS Configurado**: Solo orígenes permitidos
- **Validación de Entrada**: Verificación de datos en Lambda
- **Encriptación**: DynamoDB con encriptación en reposo

### Eficiencia de Costos

- **DynamoDB bajo demanda**: Pago por uso, no por capacidad aprovisionada
- **Lambda gratuita**: 1M de solicitudes/mes gratis
- **S3 bajo uso**: Almacenamiento mínimo
- **EC2 t2.micro**: Elegible para capa gratuita

### Observabilidad

- **CloudWatch Logs**: Todos los eventos registrados
- **Métricas de Lambda**: Duración, errores, concurrencia
- **Métricas de DynamoDB**: Lecturas, escrituras, errores
- **Alertas**: Configurables para anomalías

### Escalabilidad

- **Serverless**: Escalado automático sin intervención
- **DynamoDB bajo demanda**: Escalado automático de capacidad
- **CloudFront**: Distribución global de contenido estático
- **API Gateway**: Manejo automático de concurrencia

## Solución de Problemas

### El frontend no se conecta al backend

1. Verificar que el backend está corriendo: `curl http://localhost:3001/todos`
2. Verificar la variable `VITE_API_URL` en el frontend
3. Revisar la consola del navegador para errores de CORS

### LocalStack no inicia

1. Verificar que Docker está corriendo: `docker ps`
2. Revisar logs: `docker-compose logs localstack`
3. Liberar puerto 4566: `lsof -i :4566`

### Errores de permisos IAM en AWS

1. Verificar credenciales: `aws sts get-caller-identity`
2. Revisar políticas IAM del usuario
3. Asegurar permisos para: Lambda, DynamoDB, S3, VPC, EC2

## Próximos Pasos

1. **Agregar autenticación**: Integrar Cognito o Auth0
2. **Mejorar interfaz**: Agregar temas, filtros avanzados
3. **Implementar notificaciones**: SNS para alertas
4. **Agregar análisis**: Kinesis para tracking de uso
5. **Optimizar costos**: Reservar instancias EC2, capacidad DynamoDB

## Referencias y Recursos

- [AWS Serverless Application Model (SAM)](https://aws.amazon.com/serverless/sam/)
- [Serverless Framework Documentation](https://www.serverless.com/framework/docs)
- [AWS Lambda Best Practices](https://docs.aws.amazon.com/lambda/latest/dg/best-practices.html)
- [DynamoDB Developer Guide](https://docs.aws.amazon.com/dynamodb/latest/developerguide/)
- [LocalStack Documentation](https://docs.localstack.cloud/)

## Licencia

MIT License - Ver LICENSE para más detalles

## Autor

Proyecto académico - Cloud Computing - UDEA 2025

## Soporte

Para preguntas o problemas, crear un issue en el repositorio o contactar al instructor.
