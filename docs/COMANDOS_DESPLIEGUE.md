# Comandos usados para desplegar el proyecto

Guía rápida de terminal (PowerShell/Bash) para reproducir el despliegue de la app ToDo serverless en AWS.

## 1) Prerrequisitos locales
```bash
aws --version
serverless -v
node -v
pnpm -v
python --version
```

## 2) Credenciales y región
Configura y verifica que las claves y la región sean correctas (ej. `us-east-1`):
```bash
aws configure
aws sts get-caller-identity
aws configure list
```

## 3) Backend (Lambda + API Gateway + DynamoDB + S3 + VPC mínima)
Dentro de `backend/`:
```bash
cd backend
# Crear entorno virtual (opcional pero recomendado)
python -m venv .venv
.\\.venv\\Scripts\\activate          # PowerShell en Windows

# Instalar dependencias de la función
.\\.venv\\Scripts\\pip install -r requirements.txt

# Desplegar en prod (región us-east-1)
serverless deploy --stage prod --region us-east-1

# Consultar info y endpoints
serverless info --stage prod
aws cloudformation describe-stacks --stack-name todolist-serverless-app-prod
```
Resultado esperado (ejemplo):
- Endpoint API: `https://lgtnd9moqc.execute-api.us-east-1.amazonaws.com/todos`
- Bucket frontend: `todolist-frontend-prod-<account-id>`

## 4) Frontend (Vite + S3 estático)
Dentro de `frontend/`:
```bash
cd frontend

# Configurar la URL de la API
echo VITE_API_URL=https://lgtnd9moqc.execute-api.us-east-1.amazonaws.com > .env.production

# Instalar dependencias y compilar
pnpm install
pnpm build

# Publicar el build en el bucket indicado por el backend
aws s3 sync dist/public/ s3://todolist-frontend-prod-<account-id>/ --delete --cache-control "public, max-age=3600"
```
URL de prueba S3 (website): `http://todolist-frontend-prod-<account-id>.s3-website-us-east-1.amazonaws.com`

## 5) Verificación rápida
```bash
# API
curl https://lgtnd9moqc.execute-api.us-east-1.amazonaws.com/todos

# Frontend (cabeceras)
curl -I http://todolist-frontend-prod-<account-id>.s3-website-us-east-1.amazonaws.com
```

## 6) Limpieza (si se necesita)
```bash
# Eliminar el stack completo (borra API, Lambda, DynamoDB, VPC, bucket)
aws cloudformation delete-stack --stack-name todolist-serverless-app-prod
aws cloudformation wait stack-delete-complete --stack-name todolist-serverless-app-prod
```

## Notas de funcionamiento
- El backend es una función Lambda expuesta por API Gateway HTTP API, que persiste tareas en DynamoDB. Serverless Framework orquesta IaC vía CloudFormation.
- El frontend es un SPA Vite/React servido desde S3 en modo static website (sin CloudFront en esta configuración).
- Los outputs de CloudFormation exponen el endpoint de API y el bucket para el frontend; se usan para enlazar el `.env.production` del front.
