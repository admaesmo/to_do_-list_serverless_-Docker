# Análisis de Costos - Aplicación ToDo List Serverless

## Resumen Ejecutivo

Para el caso de uso académico especificado (**máximo 10 consultas/día durante 3 días al mes**), el costo mensual estimado es **$0.00 USD**, ya que todos los servicios utilizados están completamente cubiertos por la **capa gratuita de AWS**.

---

## Capa Gratuita de AWS (Primer Año)

AWS ofrece una capa gratuita generosa que cubre la mayoría de servicios utilizados en esta aplicación:

| Servicio | Límite Mensual | Nuestro Uso | Dentro de Límite |
|----------|---|---|---|
| **Lambda** | 1,000,000 solicitudes | 30 | ✅ Sí |
| **Lambda** | 400,000 GB-segundos | ~0.3 | ✅ Sí |
| **DynamoDB** | 25 GB almacenamiento | <1 MB | ✅ Sí |
| **DynamoDB** | 25 unidades de escritura | ~30 | ✅ Sí |
| **DynamoDB** | 25 unidades de lectura | ~30 | ✅ Sí |
| **S3** | 5 GB almacenamiento | ~10 MB | ✅ Sí |
| **S3** | 20,000 solicitudes GET | ~30 | ✅ Sí |
| **API Gateway** | 1,000,000 solicitudes | 30 | ✅ Sí |
| **EC2** | 750 horas/mes (t2.micro) | 730 | ✅ Sí |
| **CloudWatch** | 10 GB logs | <1 MB | ✅ Sí |

---

## Desglose de Costos por Servicio

### 1. AWS Lambda

**Modelo de Precios:**
- Solicitudes: $0.0000002 por solicitud
- Tiempo de ejecución: $0.0000167 por GB-segundo

**Cálculo para Uso Académico:**

```
Solicitudes/mes: 30
Tiempo promedio por solicitud: 100ms
Memoria asignada: 128 MB (0.125 GB)
Tiempo total: 30 × 0.1s × 0.125 GB = 0.375 GB-s

Costo de solicitudes: 30 × $0.0000002 = $0.000006
Costo de ejecución: 0.375 × $0.0000167 = $0.000006
Total Lambda: $0.000012

Dentro de capa gratuita: ✅ SÍ (1M solicitudes + 400K GB-s)
Costo real: $0.00
```

**Proyección a Escala (10,000 usuarios):**
```
Solicitudes/mes: 300,000
Tiempo total: 300,000 × 0.1s × 0.125 GB = 3,750 GB-s

Costo de solicitudes: 300,000 × $0.0000002 = $0.06
Costo de ejecución: 3,750 × $0.0000167 = $0.0626
Total Lambda: $0.1226 ≈ $0.12/mes
```

### 2. Amazon DynamoDB

**Modelo de Precios (Modo Bajo Demanda):**
- Escrituras: $1.25 por millón de unidades de escritura
- Lecturas: $0.25 por millón de unidades de lectura
- Almacenamiento: $0.25 por GB

**Cálculo para Uso Académico:**

```
Operaciones/mes:
- Crear tarea: 10 × 3 días = 30 escrituras
- Leer tareas: 10 × 3 días = 30 lecturas (GET /todos)
- Actualizar: 5 × 3 días = 15 escrituras (marcar completadas)
- Eliminar: 3 × 3 días = 9 escrituras

Total escrituras: 30 + 15 + 9 = 54
Total lecturas: 30

Costo de escrituras: 54 × ($1.25 / 1,000,000) = $0.0000675
Costo de lecturas: 30 × ($0.25 / 1,000,000) = $0.0000075
Almacenamiento: <1 MB = $0.00

Total DynamoDB: $0.000075

Dentro de capa gratuita: ✅ SÍ (25 unidades de escritura/lectura)
Costo real: $0.00
```

**Proyección a Escala (10,000 usuarios):**
```
Operaciones/mes:
- Escrituras: 540,000
- Lecturas: 300,000
- Almacenamiento: ~100 MB

Costo de escrituras: 540,000 × ($1.25 / 1,000,000) = $0.675
Costo de lecturas: 300,000 × ($0.25 / 1,000,000) = $0.075
Almacenamiento: 100 MB × ($0.25 / 1,024) = $0.024

Total DynamoDB: $0.774 ≈ $0.77/mes
```

### 3. Amazon S3

**Modelo de Precios:**
- Almacenamiento: $0.023 por GB
- Solicitudes GET: $0.0004 por 1,000 solicitudes
- Solicitudes PUT/POST/DELETE: $0.005 por 1,000 solicitudes

**Cálculo para Uso Académico:**

```
Almacenamiento:
- Frontend compilado: ~5 MB
- Costo: 5 MB × ($0.023 / 1,024) = $0.00011

Solicitudes GET:
- Usuarios accediendo a la app: 10 × 3 días = 30
- Solicitudes por sesión: ~20 (HTML, CSS, JS, imágenes)
- Total GET: 30 × 20 = 600
- Costo: 600 × ($0.0004 / 1,000) = $0.00024

Total S3: $0.00035

Dentro de capa gratuita: ✅ SÍ (5 GB almacenamiento + 20K GET)
Costo real: $0.00
```

**Proyección a Escala (10,000 usuarios):**
```
Almacenamiento: 5 MB (sin cambios)
Solicitudes GET: 10,000 × 20 = 200,000

Costo almacenamiento: $0.00011
Costo GET: 200,000 × ($0.0004 / 1,000) = $0.08

Total S3: $0.08/mes
```

### 4. API Gateway

**Modelo de Precios:**
- Solicitudes HTTP: $3.50 por millón de solicitudes
- Transferencia de datos: $0.09 por GB

**Cálculo para Uso Académico:**

```
Solicitudes HTTP:
- 30 solicitudes/mes
- Costo: 30 × ($3.50 / 1,000,000) = $0.000105

Transferencia de datos:
- ~1 KB por solicitud
- Total: 30 KB = 0.00003 GB
- Costo: 0.00003 × $0.09 = $0.0000027

Total API Gateway: $0.000108

Dentro de capa gratuita: ✅ SÍ (1M solicitudes)
Costo real: $0.00
```

**Proyección a Escala (10,000 usuarios):**
```
Solicitudes HTTP: 300,000
Transferencia: 300 KB = 0.0003 GB

Costo solicitudes: 300,000 × ($3.50 / 1,000,000) = $1.05
Costo transferencia: 0.0003 × $0.09 = $0.000027

Total API Gateway: $1.05/mes
```

### 5. Amazon EC2

**Modelo de Precios:**
- t2.micro: $0.0116 por hora (en demanda)
- Capa gratuita: 750 horas/mes

**Cálculo para Uso Académico:**

```
Horas/mes: 730 (1 mes = 730 horas aprox.)
Instancia: t2.micro (apagada, no consume)

Costo: $0.00 (dentro de capa gratuita)
```

**Nota:** La instancia está apagada por defecto, por lo que no consume recursos.

### 6. CloudWatch

**Modelo de Precios:**
- Logs: $0.50 por GB ingerido
- Capa gratuita: 10 GB/mes

**Cálculo para Uso Académico:**

```
Logs generados:
- 30 solicitudes × ~1 KB por log = 30 KB
- Dentro de capa gratuita: ✅ SÍ

Costo: $0.00
```

---

## Resumen de Costos Mensuales

### Escenario 1: Uso Académico (10 consultas/día, 3 días/mes)

| Servicio | Uso | Costo |
|----------|-----|-------|
| Lambda | 30 solicitudes | $0.00 |
| DynamoDB | 54 escrituras, 30 lecturas | $0.00 |
| S3 | 5 MB almacenamiento | $0.00 |
| API Gateway | 30 solicitudes | $0.00 |
| EC2 | t2.micro (apagada) | $0.00 |
| CloudWatch | <1 MB logs | $0.00 |
| **Total Mensual** | | **$0.00** |
| **Total Anual** | | **$0.00** |

### Escenario 2: Uso Moderado (100 consultas/día, 20 días/mes)

| Servicio | Uso | Costo |
|----------|-----|-------|
| Lambda | 2,000 solicitudes | $0.00 |
| DynamoDB | 3,600 escrituras, 2,000 lecturas | $0.00 |
| S3 | 5 MB almacenamiento | $0.00 |
| API Gateway | 2,000 solicitudes | $0.00 |
| EC2 | t2.micro | $0.00 |
| CloudWatch | <1 MB logs | $0.00 |
| **Total Mensual** | | **$0.00** |
| **Total Anual** | | **$0.00** |

### Escenario 3: Uso Intensivo (1,000 consultas/día, 30 días/mes)

| Servicio | Uso | Costo |
|----------|-----|-------|
| Lambda | 30,000 solicitudes | $0.00 |
| DynamoDB | 36,000 escrituras, 30,000 lecturas | $0.00 |
| S3 | 5 MB almacenamiento | $0.00 |
| API Gateway | 30,000 solicitudes | $0.00 |
| EC2 | t2.micro | $0.00 |
| CloudWatch | <1 MB logs | $0.00 |
| **Total Mensual** | | **$0.00** |
| **Total Anual** | | **$0.00** |

### Escenario 4: Escala Empresarial (10,000 usuarios activos)

| Servicio | Uso | Costo/Mes |
|----------|-----|-----------|
| Lambda | 300,000 solicitudes | $0.12 |
| DynamoDB | 540K escrituras, 300K lecturas | $0.77 |
| S3 | 5 MB almacenamiento | $0.08 |
| API Gateway | 300,000 solicitudes | $1.05 |
| EC2 | t2.micro (apagada) | $0.00 |
| CloudWatch | 10 MB logs | $0.00 |
| **Total Mensual** | | **$2.02** |
| **Total Anual** | | **$24.24** |

---

## Factores que Afectan los Costos

### 1. Número de Usuarios

```
Relación lineal:
- 1 usuario = $0.00
- 100 usuarios = $0.00 (dentro de capa gratuita)
- 1,000 usuarios = $0.00 (dentro de capa gratuita)
- 10,000 usuarios = $2.02/mes
- 100,000 usuarios = $20.20/mes
```

### 2. Número de Operaciones

```
Operaciones típicas por usuario/mes:
- Crear tareas: 10
- Leer tareas: 50
- Actualizar tareas: 20
- Eliminar tareas: 5
Total: 85 operaciones/usuario/mes
```

### 3. Tamaño de Datos

```
Tamaño promedio por tarea:
- id: 36 bytes (UUID)
- text: 100 bytes (promedio)
- checked: 1 byte
- timestamps: 40 bytes
Total: ~177 bytes/tarea

1,000 tareas = 177 KB
10,000 tareas = 1.77 MB
100,000 tareas = 17.7 MB
```

### 4. Región de AWS

Los precios varían según la región. Usamos **us-east-1** (la más económica).

---

## Optimización de Costos

### 1. Usar Capa Gratuita al Máximo

✅ **Implementado:**
- DynamoDB en modo bajo demanda
- Lambda con 128 MB (mínimo)
- S3 con políticas de ciclo de vida

### 2. Implementar Caché

```
Agregar CloudFront para:
- Reducir solicitudes a S3
- Reducir solicitudes a API Gateway
- Mejorar velocidad global
```

**Costo CloudFront:**
- 50 GB transferencia: $0.085 × 50 = $4.25/mes

### 3. Comprimir Datos

```
Gzip en S3 y API Gateway:
- HTML: 50 KB → 15 KB (70% reducción)
- JSON: 10 KB → 3 KB (70% reducción)
- Ahorro: ~30% en transferencia
```

### 4. Implementar TTL en DynamoDB

```
Para datos que expiran:
- Sesiones: 24 horas TTL
- Caché: 1 hora TTL
- Ahorro: Reducir almacenamiento
```

### 5. Usar Instancias Reservadas (Escala Empresarial)

```
Si escalamos a producción:
- t2.micro bajo demanda: $0.0116/hora
- t2.micro reservada (1 año): $0.0085/hora
- Ahorro: 27% anual
```

---

## Comparativa con Otras Arquitecturas

### Arquitectura Tradicional (Servidor Dedicado)

```
Servidor VPS: $5-10/mes
Base de datos: $5-15/mes
Almacenamiento: $2-5/mes
Ancho de banda: $1-3/mes
Total: $13-33/mes

Desventajas:
- Costo fijo independiente del uso
- Gestión manual de infraestructura
- Escalado manual
- Backups manuales
```

### Arquitectura Serverless (Nuestra Solución)

```
Costo académico: $0.00/mes
Costo empresarial: $2-50/mes (según uso)

Ventajas:
- Pago por uso
- Escalado automático
- Sin gestión de servidores
- Backups automáticos
```

### Comparativa de Costos Anuales

| Escenario | Tradicional | Serverless | Ahorro |
|-----------|------------|-----------|--------|
| Académico | $156/año | $0/año | 100% |
| Startup | $300/año | $50/año | 83% |
| Pequeña empresa | $600/año | $200/año | 67% |
| Empresa mediana | $2,000/año | $1,000/año | 50% |

---

## Recomendaciones Finales

### Para Desarrollo Académico

✅ **Usar capa gratuita completamente**
- Costo: $0/mes
- Suficiente para testing y demostración

### Para Startup/MVP

✅ **Mantener serverless**
- Costo: $50-200/mes
- Escalabilidad automática
- Bajo riesgo financiero

### Para Producción

✅ **Considerar optimizaciones:**
1. CloudFront para CDN
2. Reserved Capacity en DynamoDB
3. Monitoreo de costos con AWS Cost Explorer
4. Alertas de presupuesto

### Configurar Alertas de Presupuesto

```bash
aws budgets create-budget \
  --account-id 123456789 \
  --budget file://budget-config.json \
  --notifications-with-subscribers file://notifications.json
```

---

## Herramientas de Estimación

### AWS Pricing Calculator

Usar [AWS Pricing Calculator](https://calculator.aws/) para:
- Estimar costos personalizados
- Comparar regiones
- Evaluar diferentes configuraciones

### AWS Cost Explorer

En AWS Console:
1. Ir a **Billing** → **Cost Explorer**
2. Crear reportes personalizados
3. Analizar tendencias de costos

### CloudWatch Insights

```
Analizar logs de costos:
fields @timestamp, @message, @duration
| stats sum(@duration) as totalDuration by @message
```

---

## Conclusión

La arquitectura serverless propuesta es **altamente económica** para el caso de uso académico, con un costo mensual de **$0.00 USD** gracias a la capa gratuita de AWS. Incluso con escalado significativo, los costos permanecen bajos comparado con arquitecturas tradicionales.

**Recomendación:** Mantener esta arquitectura serverless para maximizar eficiencia de costos y escalabilidad.
