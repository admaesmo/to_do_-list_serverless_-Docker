#!/bin/bash

# Script para inicializar LocalStack con los recursos necesarios para el proyecto TodoList

set -e

echo "Inicializando LocalStack para TodoList..."

# Configurar variables de entorno
export AWS_ACCESS_KEY_ID=test
export AWS_SECRET_ACCESS_KEY=test
export AWS_DEFAULT_REGION=us-east-1
export AWS_ENDPOINT_URL=http://localstack:4566

# Esperar a que LocalStack esté listo
echo "Esperando a que LocalStack esté disponible..."
for i in {1..30}; do
  if curl -s http://localstack:4566/_localstack/health | grep -q '"services"'; then
    echo "LocalStack está listo!"
    break
  fi
  echo "Intento $i/30..."
  sleep 1
done

# Crear tabla DynamoDB
echo "Creando tabla DynamoDB..."
aws dynamodb create-table \
  --table-name TodosTable-dev \
  --attribute-definitions AttributeName=id,AttributeType=S \
  --key-schema AttributeName=id,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --endpoint-url http://localstack:4566 \
  --region us-east-1 || echo "Tabla ya existe"

# Crear bucket S3
echo "Creando bucket S3..."
aws s3 mb s3://todolist-frontend-dev-123456789 \
  --endpoint-url http://localstack:4566 \
  --region us-east-1 || echo "Bucket ya existe"

# Configurar política de acceso público para el bucket
echo "Configurando política de acceso público para S3..."
aws s3api put-bucket-policy \
  --bucket todolist-frontend-dev-123456789 \
  --policy '{
    "Version": "2012-10-17",
    "Statement": [
      {
        "Sid": "PublicReadGetObject",
        "Effect": "Allow",
        "Principal": "*",
        "Action": "s3:GetObject",
        "Resource": "arn:aws:s3:::todolist-frontend-dev-123456789/*"
      }
    ]
  }' \
  --endpoint-url http://localstack:4566 \
  --region us-east-1 || echo "Política ya configurada"

# Configurar sitio web estático en S3
echo "Configurando sitio web estático en S3..."
aws s3 website s3://todolist-frontend-dev-123456789 \
  --index-document index.html \
  --error-document index.html \
  --endpoint-url http://localstack:4566 \
  --region us-east-1 || echo "Sitio web ya configurado"

echo "Inicialización de LocalStack completada!"
