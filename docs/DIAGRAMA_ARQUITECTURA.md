# Diagrama de Arquitectura - Aplicación ToDo List Serverless

## Diagrama General de la Arquitectura

```mermaid
graph TB
    subgraph "Internet"
        Users["👥 Usuarios"]
    end
    
    subgraph "AWS Cloud"
        subgraph "Capa de Presentación"
            CF["🌐 CloudFront<br/>(CDN - Opcional)"]
            S3["📦 Amazon S3<br/>(Frontend Estático)"]
        end
        
        subgraph "Capa de Integración"
            APIGW["🔌 API Gateway<br/>(HTTP/HTTPS)"]
        end
        
        subgraph "Capa de Lógica de Negocio"
            LAMBDA["⚡ AWS Lambda<br/>(Python 3.11)"]
        end
        
        subgraph "Capa de Datos"
            DDB["🗄️ DynamoDB<br/>(NoSQL)"]
        end
        
        subgraph "Capa de Infraestructura"
            VPC["🔒 VPC<br/>(10.0.0.0/16)"]
            SUBNET["🌐 Subred Pública<br/>(10.0.1.0/24)"]
            IGW["🚪 Internet Gateway"]
            EC2["💻 EC2 Instance<br/>(t2.micro - Apagada)"]
            SG["🛡️ Security Group"]
        end
        
        subgraph "Capa de Monitoreo"
            CW["📊 CloudWatch<br/>(Logs & Métricas)"]
            ALARM["🔔 Alarmas"]
        end
    end
    
    subgraph "Desarrollo Local"
        DOCKER["🐳 Docker Compose"]
        LOCALSTACK["🏗️ LocalStack<br/>(Emulación AWS)"]
        FRONTEND_DEV["⚛️ React Dev Server"]
        BACKEND_DEV["🐍 Python Backend"]
    end
    
    Users -->|HTTPS| CF
    CF -->|GET| S3
    Users -->|API Calls| APIGW
    APIGW -->|Invoca| LAMBDA
    LAMBDA -->|Read/Write| DDB
    LAMBDA -->|Logs| CW
    CW -->|Alertas| ALARM
    
    VPC -->|Contiene| SUBNET
    SUBNET -->|Contiene| EC2
    SUBNET -->|Contiene| LAMBDA
    SUBNET -->|Contiene| DDB
    SUBNET -->|Conecta a| IGW
    EC2 -->|Protegido por| SG
    
    DOCKER -->|Contiene| LOCALSTACK
    LOCALSTACK -->|Emula| LAMBDA
    LOCALSTACK -->|Emula| DDB
    DOCKER -->|Contiene| FRONTEND_DEV
    DOCKER -->|Contiene| BACKEND_DEV
    
    style Users fill:#e1f5ff
    style CF fill:#fff3e0
    style S3 fill:#fff3e0
    style APIGW fill:#f3e5f5
    style LAMBDA fill:#f3e5f5
    style DDB fill:#e8f5e9
    style VPC fill:#fce4ec
    style DOCKER fill:#f1f8e9
    style LOCALSTACK fill:#f1f8e9
```

## Flujo de Datos - Crear Tarea

```mermaid
sequenceDiagram
    participant User as 👤 Usuario
    participant Browser as 🌐 Navegador
    participant S3 as 📦 S3<br/>(Frontend)
    participant APIGW as 🔌 API Gateway
    participant Lambda as ⚡ Lambda
    participant DDB as 🗄️ DynamoDB
    
    User->>Browser: Escribe tarea
    Browser->>Browser: Valida entrada
    Browser->>APIGW: POST /todos
    APIGW->>Lambda: Invoca función
    Lambda->>Lambda: Valida datos
    Lambda->>Lambda: Genera UUID
    Lambda->>DDB: PutItem (nueva tarea)
    DDB-->>Lambda: Confirmación
    Lambda-->>APIGW: Respuesta 201
    APIGW-->>Browser: JSON con tarea
    Browser->>Browser: Actualiza estado
    Browser-->>User: Muestra tarea creada
```

## Flujo de Datos - Obtener Tareas

```mermaid
sequenceDiagram
    participant User as 👤 Usuario
    participant Browser as 🌐 Navegador
    participant APIGW as 🔌 API Gateway
    participant Lambda as ⚡ Lambda
    participant DDB as 🗄️ DynamoDB
    
    User->>Browser: Abre aplicación
    Browser->>Browser: useEffect monta
    Browser->>APIGW: GET /todos
    APIGW->>Lambda: Invoca función
    Lambda->>DDB: Scan tabla
    DDB-->>Lambda: Array de tareas
    Lambda->>Lambda: Ordena por fecha
    Lambda-->>APIGW: Respuesta 200
    APIGW-->>Browser: JSON con tareas
    Browser->>Browser: setState(tareas)
    Browser-->>User: Renderiza lista
```

## Flujo de Datos - Actualizar Tarea

```mermaid
sequenceDiagram
    participant User as 👤 Usuario
    participant Browser as 🌐 Navegador
    participant APIGW as 🔌 API Gateway
    participant Lambda as ⚡ Lambda
    participant DDB as 🗄️ DynamoDB
    
    User->>Browser: Marca tarea completada
    Browser->>APIGW: PUT /todos/{id}
    APIGW->>Lambda: Invoca función
    Lambda->>Lambda: Valida ID
    Lambda->>DDB: GetItem (verifica existencia)
    DDB-->>Lambda: Item encontrado
    Lambda->>DDB: UpdateItem (checked=true)
    DDB-->>Lambda: Item actualizado
    Lambda-->>APIGW: Respuesta 200
    APIGW-->>Browser: JSON actualizado
    Browser->>Browser: Actualiza estado
    Browser-->>User: Muestra animación
```

## Arquitectura de Componentes React

```mermaid
graph TD
    App["App.tsx<br/>(Raíz)"]
    ThemeProvider["ThemeProvider<br/>(Tema claro/oscuro)"]
    Router["Router<br/>(Wouter)"]
    Home["Home.tsx<br/>(Página principal)"]
    
    Header["Header<br/>- Título<br/>- Progreso circular"]
    InputTarea["InputTarea<br/>- Formulario<br/>- Validación"]
    Filtros["Filtros<br/>- Todas<br/>- Activas<br/>- Completadas"]
    Buscador["Buscador<br/>- Input búsqueda"]
    ListaTareas["ListaTareas<br/>- Array de items"]
    ItemTarea["ItemTarea<br/>- Checkbox<br/>- Texto<br/>- Botón eliminar"]
    
    App -->|Proporciona| ThemeProvider
    ThemeProvider -->|Contiene| Router
    Router -->|Renderiza| Home
    Home -->|Contiene| Header
    Home -->|Contiene| InputTarea
    Home -->|Contiene| Filtros
    Home -->|Contiene| Buscador
    Home -->|Contiene| ListaTareas
    ListaTareas -->|Renderiza| ItemTarea
    
    style App fill:#e3f2fd
    style ThemeProvider fill:#f3e5f5
    style Router fill:#f3e5f5
    style Home fill:#e8f5e9
    style Header fill:#fff3e0
    style InputTarea fill:#fff3e0
    style Filtros fill:#fff3e0
    style Buscador fill:#fff3e0
    style ListaTareas fill:#fce4ec
    style ItemTarea fill:#fce4ec
```

## Estructura de Base de Datos

```mermaid
erDiagram
    TODOS ||--o{ ATTRIBUTES : contains
    
    TODOS {
        string id PK "UUID único"
        string text "Contenido de la tarea"
        boolean checked "Estado completado"
        string createdAt "Fecha de creación (ISO 8601)"
        string updatedAt "Fecha de actualización (ISO 8601)"
    }
    
    ATTRIBUTES {
        string type "Tipo de atributo"
        string value "Valor del atributo"
    }
```

**Tabla: TodosTable-dev**

| Atributo | Tipo | Descripción |
|----------|------|------------|
| id | String (PK) | UUID único de la tarea |
| text | String | Contenido de la tarea (máx 1000 caracteres) |
| checked | Boolean | Estado: true = completada, false = pendiente |
| createdAt | String | Timestamp ISO 8601 de creación |
| updatedAt | String | Timestamp ISO 8601 de última actualización |

## Topología de Red

```mermaid
graph TB
    subgraph "AWS Region: us-east-1"
        subgraph "VPC (10.0.0.0/16)"
            subgraph "Subred Pública (10.0.1.0/24)"
                EC2["EC2 Instance<br/>10.0.1.x"]
                Lambda["Lambda Function<br/>(Sin IP fija)"]
                DDB["DynamoDB<br/>(Servicio administrado)"]
            end
            IGW["Internet Gateway"]
            RT["Route Table<br/>0.0.0.0/0 → IGW"]
        end
        
        S3["S3 Bucket<br/>(Servicio global)"]
        APIGW["API Gateway<br/>(Servicio regional)"]
    end
    
    Internet["Internet<br/>0.0.0.0/0"]
    
    Internet -->|HTTPS| IGW
    IGW -->|Enruta| RT
    RT -->|Permite| EC2
    RT -->|Permite| Lambda
    Internet -->|HTTPS| APIGW
    APIGW -->|Invoca| Lambda
    Lambda -->|Lee/Escribe| DDB
    Internet -->|HTTPS| S3
    
    style VPC fill:#e1f5ff,stroke:#01579b,stroke-width:2px
    style IGW fill:#fff3e0,stroke:#e65100,stroke-width:2px
    style RT fill:#fff3e0,stroke:#e65100,stroke-width:2px
    style EC2 fill:#fce4ec,stroke:#880e4f,stroke-width:2px
    style Lambda fill:#f3e5f5,stroke:#4a148c,stroke-width:2px
    style DDB fill:#e8f5e9,stroke:#1b5e20,stroke-width:2px
    style S3 fill:#fff3e0,stroke:#e65100,stroke-width:2px
    style APIGW fill:#f3e5f5,stroke:#4a148c,stroke-width:2px
```

## Ciclo de Vida de una Solicitud

```mermaid
graph LR
    A["1. Usuario<br/>interactúa"] -->|Evento| B["2. React<br/>maneja evento"]
    B -->|Validación| C["3. Validación<br/>en cliente"]
    C -->|HTTP| D["4. API Gateway<br/>recibe"]
    D -->|Enruta| E["5. Lambda<br/>invocada"]
    E -->|Valida| F["6. Validación<br/>en servidor"]
    F -->|Query| G["7. DynamoDB<br/>procesa"]
    G -->|Respuesta| H["8. Lambda<br/>retorna"]
    H -->|HTTP| I["9. API Gateway<br/>retorna"]
    I -->|JSON| J["10. React<br/>actualiza"]
    J -->|Renderiza| K["11. Usuario<br/>ve cambio"]
    
    style A fill:#e3f2fd
    style B fill:#e3f2fd
    style C fill:#e3f2fd
    style D fill:#f3e5f5
    style E fill:#f3e5f5
    style F fill:#f3e5f5
    style G fill:#e8f5e9
    style H fill:#f3e5f5
    style I fill:#f3e5f5
    style J fill:#e3f2fd
    style K fill:#e3f2fd
```

## Matriz de Responsabilidades

```
┌─────────────────────┬──────────────┬──────────────┬──────────────┐
│ Componente          │ Responsable  │ Escalabilidad│ Costo        │
├─────────────────────┼──────────────┼──────────────┼──────────────┤
│ Frontend (S3)       │ AWS          │ Automática   │ Bajo         │
│ API Gateway         │ AWS          │ Automática   │ Bajo         │
│ Lambda              │ AWS          │ Automática   │ Bajo         │
│ DynamoDB            │ AWS          │ Automática   │ Bajo         │
│ VPC/EC2             │ AWS          │ Manual       │ Bajo         │
│ CloudWatch          │ AWS          │ Automática   │ Bajo         │
└─────────────────────┴──────────────┴──────────────┴──────────────┘
```

## Flujo de Despliegue

```mermaid
graph LR
    A["Código<br/>Local"] -->|Git Push| B["GitHub<br/>Repositorio"]
    B -->|Webhook| C["CI/CD<br/>Pipeline"]
    C -->|serverless deploy| D["CloudFormation<br/>Stack"]
    D -->|Crea| E["Lambda"]
    D -->|Crea| F["DynamoDB"]
    D -->|Crea| G["S3"]
    D -->|Crea| H["API Gateway"]
    E -->|Registra| I["CloudWatch"]
    F -->|Registra| I
    G -->|Registra| I
    H -->|Registra| I
    I -->|Monitorea| J["Aplicación<br/>en Producción"]
    
    style A fill:#e3f2fd
    style B fill:#e3f2fd
    style C fill:#fff3e0
    style D fill:#f3e5f5
    style E fill:#f3e5f5
    style F fill:#e8f5e9
    style G fill:#fff3e0
    style H fill:#f3e5f5
    style I fill:#fce4ec
    style J fill:#c8e6c9
```

## Matriz de Seguridad

```
┌──────────────────────┬──────────────┬──────────────────┐
│ Capa                 │ Mecanismo    │ Implementación   │
├──────────────────────┼──────────────┼──────────────────┤
│ Acceso               │ IAM Roles    │ Principio menor  │
│                      │              │ privilegio       │
├──────────────────────┼──────────────┼──────────────────┤
│ Transporte           │ HTTPS/TLS    │ API Gateway      │
│                      │              │ + CloudFront     │
├──────────────────────┼──────────────┼──────────────────┤
│ Datos en Reposo      │ Encriptación │ DynamoDB + S3    │
│                      │ AES-256      │ (por defecto)    │
├──────────────────────┼──────────────┼──────────────────┤
│ Validación           │ Input        │ Lambda           │
│                      │ Validation   │ + Cliente        │
├──────────────────────┼──────────────┼──────────────────┤
│ CORS                 │ Políticas    │ API Gateway      │
│                      │ CORS         │ Configurado      │
├──────────────────────┼──────────────┼──────────────────┤
│ Red                  │ Security     │ VPC + Subnet     │
│                      │ Groups       │ + IGW            │
└──────────────────────┴──────────────┴──────────────────┘
```

## Comparativa: Desarrollo Local vs Producción

```mermaid
graph TB
    subgraph "Desarrollo Local"
        DL_Docker["Docker Compose"]
        DL_LS["LocalStack"]
        DL_FE["Frontend Dev Server"]
        DL_BE["Backend Local"]
        DL_DDB["DynamoDB Local"]
        DL_Docker -->|Contiene| DL_LS
        DL_Docker -->|Contiene| DL_FE
        DL_Docker -->|Contiene| DL_BE
        DL_Docker -->|Contiene| DL_DDB
    end
    
    subgraph "Producción AWS"
        PROD_S3["S3 Frontend"]
        PROD_CF["CloudFront"]
        PROD_APIGW["API Gateway"]
        PROD_Lambda["Lambda"]
        PROD_DDB["DynamoDB"]
        PROD_CW["CloudWatch"]
        PROD_CF -->|Sirve| PROD_S3
        PROD_APIGW -->|Invoca| PROD_Lambda
        PROD_Lambda -->|Lee/Escribe| PROD_DDB
        PROD_Lambda -->|Registra| PROD_CW
    end
    
    DL_FE -.->|Mismo código| PROD_S3
    DL_BE -.->|Mismo código| PROD_Lambda
    DL_DDB -.->|Mismo esquema| PROD_DDB
    
    style DL_Docker fill:#f1f8e9
    style PROD_S3 fill:#fff3e0
    style PROD_CF fill:#fff3e0
    style PROD_APIGW fill:#f3e5f5
    style PROD_Lambda fill:#f3e5f5
    style PROD_DDB fill:#e8f5e9
    style PROD_CW fill:#fce4ec
```

---

## Notas Técnicas

1. **Escalabilidad:** Todos los servicios escalan automáticamente según demanda
2. **Disponibilidad:** Multi-AZ para DynamoDB y Lambda (automático)
3. **Recuperación:** Backups automáticos en DynamoDB
4. **Monitoreo:** CloudWatch registra todas las operaciones
5. **Costo:** Modelo de pago por uso, muy económico para bajo volumen
