# Documento Técnico - Arquitectura de la Aplicación ToDo List Serverless

## 1. Introducción

Este documento describe la arquitectura completa de la aplicación **ToDo List Serverless**, un proyecto académico de Cloud Computing que demuestra la implementación de una solución cloud moderna utilizando servicios de AWS. La aplicación es una herramienta simple pero funcional para gestionar tareas, construida con principios de arquitectura serverless, infraestructura como código (IaC) y buenas prácticas de seguridad.

## 2. Descripción General de la Solución

### 2.1 Objetivo

Crear una aplicación web escalable, segura y económica que permita a los usuarios crear, leer, actualizar y eliminar tareas (CRUD) utilizando una arquitectura serverless en AWS.

### 2.2 Requisitos del Proyecto

El proyecto cumple con los siguientes requisitos del módulo de Cloud Computing:

**Infraestructura (Módulo 2)**
- ✅ Crear una instancia EC2 (t2.micro, apagada)
- ✅ Crear y configurar una VPC con subred pública
- ✅ Configurar un bucket S3 para hospedar el frontend
- ✅ Implementar roles IAM y seguridad básica

**Serverless (Módulo 3)**
- ✅ Desarrollar función Lambda conectada a API Gateway
- ✅ Implementar flujo de datos: formulario → API → almacenamiento → respuesta
- ✅ Integración con DynamoDB para persistencia

**Monitoreo y Costos**
- ✅ Configurar CloudWatch para métricas y logs
- ✅ Estimación de costos (prácticamente $0 para uso académico)

## 3. Arquitectura de la Solución

### 3.1 Componentes Principales

```
┌─────────────────────────────────────────────────────────────────┐
│                    CAPA DE PRESENTACIÓN                         │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Frontend React (Vite + Tailwind CSS)                    │   │
│  │  - Interfaz de usuario moderna y responsiva             │   │
│  │  - Gestión de estado local con React Hooks              │   │
│  │  - Consumo de API REST                                  │   │
│  └──────────────────────────────────────────────────────────┘   │
│                              │                                   │
│                              ▼                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Amazon S3 (Almacenamiento Estático)                    │   │
│  │  - Hosting de archivos HTML, CSS, JS                    │   │
│  │  - Configuración de sitio web estático                  │   │
│  │  - Política de acceso público para lectura              │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    CAPA DE INTEGRACIÓN                          │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  API Gateway                                             │   │
│  │  - Expone endpoints HTTP/HTTPS                          │   │
│  │  - Manejo de CORS                                       │   │
│  │  - Autenticación y autorización (opcional)              │   │
│  │  - Rate limiting y throttling                           │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    CAPA DE LÓGICA DE NEGOCIO                    │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  AWS Lambda (Función Serverless)                        │   │
│  │  - Manejador de solicitudes HTTP                        │   │
│  │  - Validación de datos                                  │   │
│  │  - Lógica de operaciones CRUD                           │   │
│  │  - Manejo de errores                                    │   │
│  │  - Integración con DynamoDB                             │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    CAPA DE DATOS                                │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Amazon DynamoDB (Base de Datos NoSQL)                  │   │
│  │  - Tabla: TodosTable-dev                                │   │
│  │  - Clave primaria: id (String)                          │   │
│  │  - Atributos: text, checked, createdAt, updatedAt       │   │
│  │  - Modo de facturación: bajo demanda                    │   │
│  │  - Encriptación en reposo                               │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    CAPA DE INFRAESTRUCTURA                      │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  VPC (Virtual Private Cloud)                            │   │
│  │  - CIDR: 10.0.0.0/16                                    │   │
│  │  - Subred pública: 10.0.1.0/24                          │   │
│  │  - Internet Gateway para acceso público                 │   │
│  │  - Tabla de rutas configurada                           │   │
│  │                                                          │   │
│  │  EC2 Instance (t2.micro)                                │   │
│  │  - Requisito académico (apagada)                        │   │
│  │  - Grupo de seguridad configurado                       │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    CAPA DE MONITOREO                            │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  CloudWatch                                              │   │
│  │  - Logs de Lambda                                       │   │
│  │  - Métricas de DynamoDB                                 │   │
│  │  - Métricas de API Gateway                              │   │
│  │  - Dashboards personalizados                            │   │
│  │  - Alarmas y notificaciones                             │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

### 3.2 Flujo de Datos

#### Crear una Tarea (POST /todos)

```
1. Usuario escribe texto en el formulario
   │
   ├─→ Validación en cliente (React)
   │
   ├─→ Envío HTTP POST a API Gateway
   │
   ├─→ API Gateway recibe solicitud
   │   - Valida CORS
   │   - Autentica (si es necesario)
   │   - Enruta a Lambda
   │
   ├─→ Lambda procesa solicitud
   │   - Valida datos de entrada
   │   - Genera UUID para la tarea
   │   - Obtiene timestamp actual
   │   - Prepara item para DynamoDB
   │
   ├─→ DynamoDB almacena la tarea
   │   - Inserta nuevo item
   │   - Retorna confirmación
   │
   ├─→ Lambda retorna respuesta
   │   - Status 201 (Created)
   │   - Body con tarea creada
   │
   ├─→ API Gateway retorna respuesta al cliente
   │
   └─→ React actualiza estado local
       - Agrega tarea a lista
       - Limpia formulario
       - Muestra confirmación visual
```

#### Obtener Tareas (GET /todos)

```
1. Componente React monta (useEffect)
   │
   ├─→ Envío HTTP GET a API Gateway
   │
   ├─→ API Gateway recibe solicitud
   │   - Valida CORS
   │   - Enruta a Lambda
   │
   ├─→ Lambda procesa solicitud
   │   - Ejecuta Scan en DynamoDB
   │   - Ordena por fecha de creación
   │   - Prepara respuesta
   │
   ├─→ DynamoDB retorna items
   │
   ├─→ Lambda retorna respuesta
   │   - Status 200 (OK)
   │   - Body con array de tareas
   │
   ├─→ API Gateway retorna respuesta al cliente
   │
   └─→ React actualiza estado
       - Almacena tareas en state
       - Re-renderiza componentes
```

#### Actualizar Tarea (PUT /todos/{id})

```
1. Usuario marca tarea como completada
   │
   ├─→ Envío HTTP PUT a API Gateway
   │
   ├─→ API Gateway recibe solicitud
   │   - Extrae ID del path
   │   - Valida CORS
   │   - Enruta a Lambda
   │
   ├─→ Lambda procesa solicitud
   │   - Valida que tarea existe
   │   - Prepara expresión de actualización
   │   - Actualiza atributos (checked, updatedAt)
   │
   ├─→ DynamoDB actualiza item
   │   - Usa UpdateItem
   │   - Retorna item actualizado
   │
   ├─→ Lambda retorna respuesta
   │   - Status 200 (OK)
   │   - Body con tarea actualizada
   │
   ├─→ API Gateway retorna respuesta al cliente
   │
   └─→ React actualiza estado local
       - Modifica tarea en lista
       - Muestra animación de completado
```

#### Eliminar Tarea (DELETE /todos/{id})

```
1. Usuario hace clic en botón eliminar
   │
   ├─→ Confirmación visual (opcional)
   │
   ├─→ Envío HTTP DELETE a API Gateway
   │
   ├─→ API Gateway recibe solicitud
   │   - Extrae ID del path
   │   - Valida CORS
   │   - Enruta a Lambda
   │
   ├─→ Lambda procesa solicitud
   │   - Valida que tarea existe
   │   - Elimina item de DynamoDB
   │
   ├─→ DynamoDB elimina item
   │   - Usa DeleteItem
   │   - Retorna confirmación
   │
   ├─→ Lambda retorna respuesta
   │   - Status 200 (OK)
   │   - Body con mensaje de confirmación
   │
   ├─→ API Gateway retorna respuesta al cliente
   │
   └─→ React actualiza estado local
       - Elimina tarea de lista
       - Muestra animación de eliminación
```

## 4. Especificaciones Técnicas

### 4.1 Frontend

**Tecnologías:**
- React 19.0.0
- Vite 7.1.7 (bundler)
- Tailwind CSS 4.1.14 (estilos)
- TypeScript 5.6.3
- Wouter 3.3.5 (enrutamiento)
- Lucide React (iconografía)

**Características:**
- Interfaz responsiva (mobile-first)
- Temas claro/oscuro
- Animaciones suaves
- Indicador de progreso circular
- Búsqueda y filtrado de tareas
- Validación de entrada en cliente

**Estructura de Componentes:**
```
App.tsx (raíz)
├── ThemeProvider
├── TooltipProvider
├── Toaster (notificaciones)
└── Router
    └── Home (página principal)
        ├── Header (título, progreso)
        ├── InputTarea (formulario)
        ├── Filtros (todas, activas, completadas)
        ├── BuscadorTareas
        └── ListaTareas
            └── ItemTarea (repetido)
```

### 4.2 Backend

**Tecnologías:**
- Python 3.11
- AWS Lambda
- AWS API Gateway
- Boto3 (SDK de AWS)

**Función Lambda:**
- Nombre: `todolist-serverless-app-dev-api`
- Memoria: 128 MB (configurable)
- Timeout: 30 segundos (configurable)
- Entorno de ejecución: Python 3.11

**Endpoints:**
| Método | Path | Descripción |
|--------|------|------------|
| GET | /todos | Obtener todas las tareas |
| POST | /todos | Crear nueva tarea |
| GET | /todos/{id} | Obtener tarea específica |
| PUT | /todos/{id} | Actualizar tarea |
| DELETE | /todos/{id} | Eliminar tarea |

### 4.3 Base de Datos

**DynamoDB - Tabla TodosTable-dev**

| Atributo | Tipo | Descripción |
|----------|------|------------|
| id | String (Clave) | UUID único de la tarea |
| text | String | Contenido de la tarea |
| checked | Boolean | Estado de completado |
| createdAt | String (ISO 8601) | Fecha de creación |
| updatedAt | String (ISO 8601) | Fecha de última actualización |

**Índices:**
- Clave primaria: `id` (HASH)
- Modo de facturación: PAY_PER_REQUEST (bajo demanda)

**Seguridad:**
- Encriptación en reposo: Habilitada
- Backup automático: Habilitado
- TTL: No configurado (datos permanentes)

### 4.4 Almacenamiento

**S3 - Bucket todolist-frontend-{stage}-{account-id}**

| Propiedad | Valor |
|-----------|-------|
| Versionado | Deshabilitado |
| Acceso público | Permitido (lectura) |
| Sitio web estático | Habilitado |
| Índice | index.html |
| Documento de error | index.html |
| Encriptación | AES-256 |

**Contenido:**
- `index.html` - Archivo HTML principal
- `assets/` - JavaScript, CSS, imágenes compiladas
- `public/` - Recursos estáticos

### 4.5 Red

**VPC - 10.0.0.0/16**

| Componente | CIDR | Descripción |
|-----------|------|------------|
| VPC | 10.0.0.0/16 | Red privada virtual |
| Subred Pública | 10.0.1.0/24 | Acceso a internet |
| Internet Gateway | - | Conexión a internet |

**Grupos de Seguridad:**

**EC2 Security Group:**
- Ingreso SSH: Puerto 22 (0.0.0.0/0) - *Cambiar en producción*
- Ingreso HTTP: Puerto 80 (0.0.0.0/0)
- Ingreso HTTPS: Puerto 443 (0.0.0.0/0)
- Egreso: Todo permitido

### 4.6 Seguridad

**Roles IAM:**

**Rol de Lambda:**
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "dynamodb:Query",
        "dynamodb:Scan",
        "dynamodb:GetItem",
        "dynamodb:PutItem",
        "dynamodb:UpdateItem",
        "dynamodb:DeleteItem"
      ],
      "Resource": "arn:aws:dynamodb:*:*:table/TodosTable-*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "logs:CreateLogGroup",
        "logs:CreateLogStream",
        "logs:PutLogEvents"
      ],
      "Resource": "arn:aws:logs:*:*:*"
    }
  ]
}
```

**CORS:**
- Orígenes permitidos: `*` (en desarrollo), especificar en producción
- Métodos: GET, POST, PUT, DELETE, OPTIONS
- Headers: Content-Type, Authorization

## 5. Análisis de Costos

### 5.1 Estimación Mensual (Uso Académico)

**Supuestos:**
- 10 consultas/día
- 3 días de uso al mes
- Total: 30 consultas/mes

| Servicio | Métrica | Uso | Precio Unitario | Costo |
|----------|---------|-----|-----------------|-------|
| Lambda | Solicitudes | 30 | $0.0000002/req | $0.00 |
| Lambda | Tiempo de ejecución | 0.3 GB-s | $0.0000167/GB-s | $0.00 |
| DynamoDB | Escrituras | 30 | $1.25/1M | $0.00 |
| DynamoDB | Lecturas | 30 | $0.25/1M | $0.00 |
| S3 | Almacenamiento | 10 MB | $0.023/GB | $0.00 |
| S3 | Solicitudes GET | 30 | $0.0004/1K | $0.00 |
| API Gateway | Solicitudes | 30 | $3.50/1M | $0.00 |
| EC2 | t2.micro | 730 h | $0.0116/h | $0.00 |
| **Total Mensual** | | | | **$0.00** |

**Nota:** Todos los servicios están dentro de la capa gratuita de AWS.

### 5.2 Capa Gratuita de AWS

| Servicio | Límite Gratuito | Uso Mensual |
|----------|-----------------|------------|
| Lambda | 1M solicitudes/mes | 30 |
| DynamoDB | 25 GB almacenamiento | <1 MB |
| S3 | 5 GB almacenamiento | ~10 MB |
| API Gateway | 1M solicitudes/mes | 30 |
| EC2 | 750 horas/mes (t2.micro) | 730 |
| CloudWatch | 10 GB logs/mes | <1 MB |

### 5.3 Proyección a Escala

Si la aplicación escalara a 10,000 usuarios activos:

| Servicio | Estimación Mensual |
|----------|------------------|
| Lambda | $2.00 |
| DynamoDB | $5.00 |
| S3 | $1.00 |
| API Gateway | $3.50 |
| EC2 (auto-scaling) | $50.00 |
| **Total** | **$61.50** |

## 6. Buenas Prácticas Implementadas

### 6.1 Seguridad

✅ **Principio de Menor Privilegio:** Roles IAM con permisos específicos
✅ **CORS Configurado:** Control de orígenes permitidos
✅ **Validación de Entrada:** Verificación en Lambda
✅ **Encriptación:** DynamoDB con encriptación en reposo
✅ **Manejo de Errores:** Respuestas de error consistentes

### 6.2 Escalabilidad

✅ **Serverless:** Sin gestión de servidores
✅ **Auto-scaling:** DynamoDB bajo demanda
✅ **Stateless:** Lambda sin estado persistente
✅ **CDN Ready:** S3 compatible con CloudFront

### 6.3 Observabilidad

✅ **CloudWatch Logs:** Todos los eventos registrados
✅ **Métricas:** Lambda, DynamoDB, API Gateway
✅ **Trazabilidad:** Request IDs en logs
✅ **Alertas:** Configurables para anomalías

### 6.4 Mantenibilidad

✅ **Infraestructura como Código:** Serverless Framework
✅ **Versionado:** Git con histórico
✅ **Documentación:** README, arquitectura, guías
✅ **Testing:** Validación de entrada y salida

## 7. Conclusiones

La arquitectura serverless implementada demuestra:

1. **Eficiencia de Costos:** Pago por uso, cero costos para uso académico
2. **Escalabilidad:** Manejo automático de carga
3. **Seguridad:** Implementación de mejores prácticas
4. **Simplicidad:** Menos infraestructura que mantener
5. **Velocidad:** Despliegue rápido y actualizaciones ágiles

Esta solución es ideal para aplicaciones con patrones de uso impredecibles, cargas variables y requisitos de bajo costo.

## 8. Referencias

- [AWS Serverless Best Practices](https://aws.amazon.com/serverless/best-practices/)
- [DynamoDB Design Patterns](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/best-practices.html)
- [Lambda Performance Optimization](https://aws.amazon.com/blogs/compute/operating-lambda-performance-optimization-part-1/)
- [AWS Well-Architected Framework](https://aws.amazon.com/architecture/well-architected/)
