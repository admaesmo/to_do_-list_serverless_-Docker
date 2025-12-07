# Guía Completa de Despliegue en AWS

## Tabla de Contenidos

1. [Preparación Previa](#preparación-previa)
2. [Configuración de AWS](#configuración-de-aws)
3. [Despliegue del Backend](#despliegue-del-backend)
4. [Despliegue del Frontend](#despliegue-del-frontend)
5. [Configuración de Dominio](#configuración-de-dominio)
6. [Verificación y Testing](#verificación-y-testing)
7. [Monitoreo y Mantenimiento](#monitoreo-y-mantenimiento)
8. [Solución de Problemas](#solución-de-problemas)

---

## Preparación Previa

### Requisitos

- Cuenta de AWS activa
- AWS CLI v2 instalado
- Serverless Framework CLI instalado
- Node.js 22+ y pnpm
- Python 3.11+
- Git configurado

### Instalación de Herramientas

#### 1. Instalar AWS CLI v2

```bash
# macOS
curl "https://awscli.amazonaws.com/AWSCLIV2.pkg" -o "AWSCLIV2.pkg"
sudo installer -pkg AWSCLIV2.pkg -target /

# Linux
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip
sudo ./aws/install

# Windows (PowerShell)
msiexec.exe /i https://awscli.amazonaws.com/AWSCLIV2.msi
```

Verificar instalación:
```bash
aws --version
```

#### 2. Instalar Serverless Framework

```bash
npm install -g serverless
serverless --version
```

#### 3. Instalar Node.js y pnpm

```bash
# Usar nvm (Node Version Manager)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install 22
nvm use 22

# Instalar pnpm
npm install -g pnpm
pnpm --version
```

---

## Configuración de AWS

### Paso 1: Crear Usuario IAM

1. Ir a [AWS Console](https://console.aws.amazon.com/)
2. Navegar a **IAM** → **Users** → **Create User**
3. Nombre: `serverless-todolist-user`
4. Seleccionar: "Provide user access to the AWS Management Console"
5. Crear contraseña personalizada
6. Siguiente → Agregar permisos

### Paso 2: Agregar Permisos

1. Seleccionar: "Attach policies directly"
2. Buscar y seleccionar estas políticas:
   - `AdministratorAccess` (para desarrollo/testing)
   - O crear política personalizada (recomendado para producción)

**Política Personalizada (Producción):**

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "lambda:*",
        "apigateway:*",
        "dynamodb:*",
        "s3:*",
        "iam:*",
        "ec2:*",
        "cloudformation:*",
        "cloudwatch:*",
        "logs:*",
        "route53:*",
        "acm:*"
      ],
      "Resource": "*"
    }
  ]
}
```

3. Crear usuario

### Paso 3: Generar Credenciales de Acceso

1. Ir a **Users** → `serverless-todolist-user`
2. Ir a **Security Credentials**
3. Crear **Access Key**
4. Seleccionar: "Application running outside AWS"
5. Guardar:
   - Access Key ID
   - Secret Access Key

### Paso 4: Configurar AWS CLI

```bash
aws configure

# Ingresar:
# AWS Access Key ID: [tu-access-key]
# AWS Secret Access Key: [tu-secret-key]
# Default region: us-east-1
# Default output format: json
```

Verificar configuración:
```bash
aws sts get-caller-identity
```

---

## Despliegue del Backend

### Paso 1: Preparar el Proyecto

```bash
# Clonar o descargar el proyecto
cd serverless-todolist

# Instalar dependencias de Python
pip install -r requirements.txt

# Verificar serverless.yml
cat serverless.yml
```

### Paso 2: Configurar Variables de Entorno

```bash
# Copiar archivo de ejemplo
cp .env.example .env

# Editar .env con tus valores
nano .env
```

**Valores importantes:**
```
AWS_REGION=us-east-1
STAGE=prod
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
```

### Paso 3: Desplegar Infraestructura

```bash
# Desplegar a AWS (producción)
serverless deploy --stage prod --region us-east-1

# O desplegar a desarrollo
serverless deploy --stage dev --region us-east-1
```

**Salida esperada:**
```
Deploying todolist-serverless-app to stage prod (us-east-1)

✔ Service deployed to stack todolist-serverless-app-prod (45s)

endpoints:
  POST - https://xxxxx.execute-api.us-east-1.amazonaws.com/prod/todos
  GET - https://xxxxx.execute-api.us-east-1.amazonaws.com/prod/todos
  GET - https://xxxxx.execute-api.us-east-1.amazonaws.com/prod/todos/{id}
  PUT - https://xxxxx.execute-api.us-east-1.amazonaws.com/prod/todos/{id}
  DELETE - https://xxxxx.execute-api.us-east-1.amazonaws.com/prod/todos/{id}

functions:
  api: todolist-serverless-app-prod-api

Stack Outputs:
  TodosTableName: TodosTable-prod
  FrontendBucketName: todolist-frontend-prod-123456789
  FrontendBucketUrl: http://todolist-frontend-prod-123456789.s3-website-us-east-1.amazonaws.com
  VPCId: vpc-xxxxx
  PublicSubnetId: subnet-xxxxx
  EC2InstanceId: i-xxxxx
```

### Paso 4: Guardar Información de Despliegue

Guardar en un archivo seguro:
```
API_ENDPOINT=https://xxxxx.execute-api.us-east-1.amazonaws.com/prod
S3_BUCKET=todolist-frontend-prod-123456789
S3_WEBSITE_URL=http://todolist-frontend-prod-123456789.s3-website-us-east-1.amazonaws.com
```

### Paso 5: Verificar Despliegue

```bash
# Probar endpoint GET
curl https://xxxxx.execute-api.us-east-1.amazonaws.com/prod/todos

# Probar endpoint POST
curl -X POST https://xxxxx.execute-api.us-east-1.amazonaws.com/prod/todos \
  -H "Content-Type: application/json" \
  -d '{"text": "Tarea de prueba"}'
```

---

## Despliegue del Frontend

### Paso 1: Preparar la Aplicación React

```bash
cd todolist-frontend

# Instalar dependencias
pnpm install

# Crear archivo .env con la URL de la API
echo "VITE_API_URL=https://xxxxx.execute-api.us-east-1.amazonaws.com/prod" > .env.production
```

### Paso 2: Construir la Aplicación

```bash
# Build para producción
pnpm build

# Verificar archivos generados
ls -la dist/
```

### Paso 3: Subir a S3

```bash
# Usar AWS CLI para sincronizar
aws s3 sync dist/ s3://todolist-frontend-prod-123456789/ \
  --delete \
  --cache-control "public, max-age=3600"

# Verificar contenido
aws s3 ls s3://todolist-frontend-prod-123456789/ --recursive
```

### Paso 4: Configurar Sitio Web Estático

```bash
# Configurar index.html como documento de índice
aws s3 website s3://todolist-frontend-prod-123456789/ \
  --index-document index.html \
  --error-document index.html
```

### Paso 5: Acceder a la Aplicación

Abrir en navegador:
```
http://todolist-frontend-prod-123456789.s3-website-us-east-1.amazonaws.com
```

---

## Configuración de Dominio

### Opción 1: Usar Route 53 (Dominio en AWS)

#### Comprar Dominio

1. Ir a **Route 53** → **Registered Domains** → **Register Domain**
2. Buscar dominio disponible (ej: `todolist.example.com`)
3. Completar información de contacto
4. Comprar dominio

#### Crear Registros DNS

1. Ir a **Route 53** → **Hosted Zones**
2. Seleccionar tu dominio
3. Crear registros:

**Para S3 (Frontend):**
```
Name: todolist.example.com
Type: A (Alias)
Alias Target: todolist-frontend-prod-123456789.s3-website-us-east-1.amazonaws.com
```

**Para API Gateway (Backend):**
```
Name: api.todolist.example.com
Type: A (Alias)
Alias Target: xxxxx.execute-api.us-east-1.amazonaws.com
```

### Opción 2: Usar CloudFront (CDN)

#### Crear Distribución CloudFront

1. Ir a **CloudFront** → **Create Distribution**
2. Configurar origen:
   - **Origin Domain:** todolist-frontend-prod-123456789.s3.amazonaws.com
   - **Origin Path:** /
   - **S3 Access:** Use OAI (Origin Access Identity)

3. Configurar comportamiento:
   - **Viewer Protocol Policy:** Redirect HTTP to HTTPS
   - **Allowed HTTP Methods:** GET, HEAD, OPTIONS, PUT, POST, PATCH, DELETE
   - **Cache Policy:** Managed-CachingOptimized

4. Crear distribución

#### Asociar Dominio

1. En CloudFront Distribution → **Edit**
2. Agregar **Alternate Domain Names:**
   ```
   todolist.example.com
   www.todolist.example.com
   ```

3. Configurar SSL Certificate:
   - Usar ACM (AWS Certificate Manager)
   - Crear certificado gratuito para tu dominio

4. Guardar cambios

#### Actualizar DNS

En Route 53:
```
Name: todolist.example.com
Type: A (Alias)
Alias Target: d111111abcdef8.cloudfront.net
```

---

## Verificación y Testing

### Paso 1: Verificar Conectividad

```bash
# Probar API
curl https://api.todolist.example.com/todos -v

# Probar Frontend
curl https://todolist.example.com -I
```

### Paso 2: Testing Manual

1. Abrir aplicación en navegador
2. Crear tarea
3. Marcar como completada
4. Buscar tarea
5. Eliminar tarea
6. Actualizar página (verificar persistencia)

### Paso 3: Testing en Diferentes Dispositivos

- Desktop (Chrome, Firefox, Safari)
- Tablet (iPad)
- Mobile (iPhone, Android)

### Paso 4: Verificar Logs

```bash
# Ver logs de Lambda
aws logs tail /aws/lambda/todolist-serverless-app-prod-api --follow

# Ver logs de CloudFront
aws cloudfront list-distributions-by-web-acl-id --web-acl-id <acl-id>
```

---

## Monitoreo y Mantenimiento

### Paso 1: Configurar CloudWatch Dashboard

```bash
# Crear dashboard personalizado
aws cloudwatch put-dashboard \
  --dashboard-name TodoListDashboard \
  --dashboard-body file://dashboard-config.json
```

**dashboard-config.json:**
```json
{
  "widgets": [
    {
      "type": "metric",
      "properties": {
        "metrics": [
          ["AWS/Lambda", "Invocations", {"stat": "Sum"}],
          ["AWS/Lambda", "Duration", {"stat": "Average"}],
          ["AWS/Lambda", "Errors", {"stat": "Sum"}],
          ["AWS/DynamoDB", "ConsumedWriteCapacityUnits"],
          ["AWS/DynamoDB", "ConsumedReadCapacityUnits"]
        ],
        "period": 300,
        "stat": "Average",
        "region": "us-east-1",
        "title": "Métricas de Aplicación"
      }
    }
  ]
}
```

### Paso 2: Configurar Alarmas

```bash
# Alarma para errores de Lambda
aws cloudwatch put-metric-alarm \
  --alarm-name todolist-lambda-errors \
  --alarm-description "Alertar si hay errores en Lambda" \
  --metric-name Errors \
  --namespace AWS/Lambda \
  --statistic Sum \
  --period 300 \
  --threshold 5 \
  --comparison-operator GreaterThanThreshold \
  --evaluation-periods 1
```

### Paso 3: Configurar Notificaciones

```bash
# Crear SNS Topic
aws sns create-topic --name todolist-alerts

# Suscribirse a alertas
aws sns subscribe \
  --topic-arn arn:aws:sns:us-east-1:123456789:todolist-alerts \
  --protocol email \
  --notification-endpoint tu-email@example.com
```

### Paso 4: Actualizar Aplicación

```bash
# Actualizar código de Lambda
serverless deploy function -f api --stage prod

# Actualizar frontend
pnpm build
aws s3 sync dist/ s3://todolist-frontend-prod-123456789/ --delete
```

---

## Solución de Problemas

### Problema: API retorna 403 Forbidden

**Causa:** Permisos IAM insuficientes

**Solución:**
```bash
# Verificar rol de Lambda
aws iam get-role --role-name todolist-serverless-app-prod-api-role

# Agregar permisos
aws iam attach-role-policy \
  --role-name todolist-serverless-app-prod-api-role \
  --policy-arn arn:aws:iam::aws:policy/AmazonDynamoDBFullAccess
```

### Problema: Frontend no carga desde S3

**Causa:** Política de bucket incorrecta

**Solución:**
```bash
# Verificar política
aws s3api get-bucket-policy --bucket todolist-frontend-prod-123456789

# Aplicar política pública
aws s3api put-bucket-policy --bucket todolist-frontend-prod-123456789 \
  --policy file://bucket-policy.json
```

**bucket-policy.json:**
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::todolist-frontend-prod-123456789/*"
    }
  ]
}
```

### Problema: CORS errors en navegador

**Causa:** API Gateway no tiene CORS configurado

**Solución:** Verificar `serverless.yml`:
```yaml
functions:
  api:
    handler: handler.lambda_handler
    events:
      - httpApi:
          path: /todos
          method: GET
          cors: true  # Asegurar que está habilitado
```

Redeploy:
```bash
serverless deploy --stage prod
```

### Problema: DynamoDB retorna "ResourceNotFoundException"

**Causa:** Tabla no existe o nombre incorrecto

**Solución:**
```bash
# Listar tablas
aws dynamodb list-tables

# Verificar nombre en .env
echo $TODOS_TABLE

# Crear tabla manualmente si es necesario
aws dynamodb create-table \
  --table-name TodosTable-prod \
  --attribute-definitions AttributeName=id,AttributeType=S \
  --key-schema AttributeName=id,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST
```

### Problema: Aplicación lenta

**Causa:** Configuración de Lambda o DynamoDB

**Solución:**
```bash
# Aumentar memoria de Lambda
serverless deploy --stage prod --param="lambdaMemory=512"

# Verificar métricas de DynamoDB
aws cloudwatch get-metric-statistics \
  --namespace AWS/DynamoDB \
  --metric-name ConsumedReadCapacityUnits \
  --dimensions Name=TableName,Value=TodosTable-prod \
  --start-time 2025-12-06T00:00:00Z \
  --end-time 2025-12-06T23:59:59Z \
  --period 3600 \
  --statistics Sum
```

---

## Checklist de Despliegue

- [ ] Crear usuario IAM con permisos
- [ ] Configurar AWS CLI
- [ ] Desplegar backend con Serverless Framework
- [ ] Verificar endpoints de API
- [ ] Construir frontend React
- [ ] Subir archivos a S3
- [ ] Configurar sitio web estático en S3
- [ ] Crear registros DNS en Route 53
- [ ] Configurar CloudFront (opcional)
- [ ] Crear certificado SSL en ACM
- [ ] Testing manual en múltiples dispositivos
- [ ] Configurar CloudWatch Dashboard
- [ ] Configurar alarmas y notificaciones
- [ ] Documentar URLs de acceso
- [ ] Crear plan de backup y disaster recovery

---

## Próximos Pasos

1. **Agregar autenticación:** Integrar Cognito o Auth0
2. **Mejorar seguridad:** WAF en CloudFront
3. **Optimizar costos:** Reserved Capacity en DynamoDB
4. **Escalar:** Multi-región con Route 53
5. **Automatizar:** CI/CD con GitHub Actions o CodePipeline

---

## Soporte

Para problemas o preguntas, consultar:
- [AWS Support Center](https://console.aws.amazon.com/support/)
- [Serverless Framework Docs](https://www.serverless.com/framework/docs)
- [AWS Documentation](https://docs.aws.amazon.com/)
