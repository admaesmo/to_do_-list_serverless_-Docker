# Guia Completa de Despliegue en AWS

## Tabla de Contenidos
1. Preparacion previa
2. Configuracion de AWS
3. Despliegue del backend (Lambda)
4. Despliegue del frontend (S3/CloudFront)
5. Dominio y certificados
6. Verificacion y pruebas
7. Monitoreo y mantenimiento
8. Solucion de problemas

---

## 1. Preparacion previa
- Cuenta de AWS activa.
- AWS CLI v2 instalado y configurado.
- Serverless Framework CLI.
- Node.js 22+ y pnpm.
- Python 3.11+.
- Git configurado.

---

## 2. Configuracion de AWS
1) Crear usuario IAM (dev/ops)
   - IAM > Users > Create user `serverless-todolist-user`.
   - Asignar permisos. Para dev se puede usar `AdministratorAccess`. En prod usar politica minima (Lambda, API Gateway, DynamoDB, S3, IAM, CloudFormation, CloudWatch, Route53, ACM).

2) Crear Access Keys
   - IAM > Users > `serverless-todolist-user` > Security credentials > Create access key (application outside AWS).

3) Configurar AWS CLI
   ```bash
   aws configure
   # region: us-east-1
   ```
   Verificar:
   ```bash
   aws sts get-caller-identity
   ```

---

## 3. Despliegue del backend (Lambda)
Ruta del proyecto backend: `backend/`

1) Instalar dependencias
```bash
cd backend
pip install -r requirements.txt
```

2) Desplegar (prod o dev)
```bash
serverless deploy --stage prod --region us-east-1
# o
serverless deploy --stage dev --region us-east-1
```

3) Guardar outputs
Anotar los valores que devuelve Serverless:
- API endpoint (prod/dev)
- TodosTableName
- FrontendBucketName / FrontendBucketUrl
- VPC/Subnet/EC2 (segun plantilla)

4) Probar API
```bash
curl https://<api-endpoint>/todos
curl -X POST https://<api-endpoint>/todos -H "Content-Type: application/json" -d '{"text":"Tarea de prueba"}'
```

---

## 4. Despliegue del frontend (S3/CloudFront)
Ruta del frontend: `frontend/`

1) Instalar dependencias y configurar API URL
```bash
cd frontend
pnpm install
echo "VITE_API_URL=https://<api-endpoint>" > .env.production
```
> Nota: si necesitas analytics, define tambien `VITE_ANALYTICS_ENDPOINT` y `VITE_ANALYTICS_WEBSITE_ID`. Si no se usan, elimina el script de analytics en `index.html`.

2) Build
```bash
pnpm build
ls dist/public
```

3) Subir a S3 (usar el bucket que dio Serverless: FrontendBucketName)
```bash
aws s3 sync dist/public/ s3://<FrontendBucketName>/ --delete --cache-control "public, max-age=3600"
```

4) Configurar sitio web estatico en S3 (solo si no usas CloudFront)
```bash
aws s3 website s3://<FrontendBucketName>/ --index-document index.html --error-document index.html
```

---

## 5. Dominio y certificados

### 5.1 Frontend via CloudFront (recomendado)
1) Crear certificado en ACM (us-east-1) para `todolist.example.com` (y `www` si aplica).
2) Crear distribucion CloudFront:
   - Origin: `<FrontendBucketName>.s3.amazonaws.com`
   - Viewer Protocol: Redirect HTTP to HTTPS
   - Cache policy: CachingOptimized
3) Asociar dominio en la distribucion: Alternate Domain Names = `todolist.example.com`
4) Seleccionar el certificado ACM creado.
5) En Route 53: crear registro A (Alias) apuntando al dominio de CloudFront (ej: dxxxx.cloudfront.net).

### 5.2 API Gateway custom domain
1) Certificado en ACM (us-east-1) para `api.todolist.example.com`.
2) API Gateway > Custom domain name:
   - Domain name: `api.todolist.example.com`
   - Certificate: el de ACM
   - Endpoint type: Regional
3) API mapping: base path `/` -> API `api` -> stage `prod` (o `dev`).
4) Route 53: registro A (Alias) apuntando al dominio asignado por API Gateway para ese custom domain.

---

## 6. Verificacion y pruebas
1) API:
```bash
curl https://api.todolist.example.com/todos
curl -X POST https://api.todolist.example.com/todos -H "Content-Type: application/json" -d '{"text":"Check"}'
```
2) Frontend:
```bash
curl -I https://todolist.example.com
```
3) Flujo UI:
   - Crear tarea, marcar completada, buscar, eliminar.
   - Probar en desktop y mobile.

---

## 7. Monitoreo y mantenimiento
- CloudWatch Logs: `/aws/lambda/<function-name>`
- Dashboards y alarmas: crear en CloudWatch para Invocations/Errors/Duration y consumo de DynamoDB.
- SNS para alertas (email/SMS) usando CloudWatch alarms.
- Actualizar backend: `serverless deploy function -f api --stage prod`
- Actualizar frontend: `pnpm build && aws s3 sync dist/public/ s3://<FrontendBucketName>/ --delete`

---

## 8. Solucion de problemas
- **403 en API**: revisar permisos del rol Lambda / API Gateway authorizer si existe.
- **CORS**: asegurarse de `cors: true` en `serverless.yml` para los eventos httpApi.
- **Tabla Dynamo no existe**: comprobar `TodosTableName` y region; crear manualmente si es necesario.
  ```bash
  aws dynamodb create-table \
    --table-name TodosTable-prod \
    --attribute-definitions AttributeName=id,AttributeType=S \
    --key-schema AttributeName=id,KeyType=HASH \
    --billing-mode PAY_PER_REQUEST
  ```
- **Frontend sin HTTPS**: usar CloudFront + ACM; no se obtiene HTTPS directo con el endpoint de S3 website.
- **Bucket no accesible**: aplicar politica publica solo si se sirve como website; con CloudFront usar OAI/OAC y bloquear acceso publico directo.
- **Placeholders de analytics**: definir variables en `.env.production` o eliminar el script de analytics en `index.html`.

---

Checklist rapida de despliegue
- [ ] AWS CLI configurado (us-east-1)
- [ ] Serverless deploy backend (prod/dev) ejecutado
- [ ] Guardar outputs: API endpoint, FrontendBucketName/Url
- [ ] Frontend build con `VITE_API_URL` correcto
- [ ] Sync `dist/public` a S3
- [ ] CloudFront configurado y registro A en Route 53
- [ ] Custom domain API Gateway + certificado + registro A
- [ ] Pruebas CRUD desde UI y curl
- [ ] Alarmas/Logs en CloudWatch
