"""
Servidor HTTP local basado en FastAPI que reutiliza la lógica del handler Lambda.

Permite probar el backend como un API REST convencional durante el desarrollo,
apuntando a DynamoDB Local o LocalStack según las variables de entorno.
"""
from __future__ import annotations

import json
import os
from typing import Any, Dict

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

import handler

TABLE_NAME = handler.TABLE_NAME
table = handler.table

AUTO_CREATE_TABLE = os.getenv("AUTO_CREATE_TABLE", "false").lower() == "true"


def ensure_table() -> None:
    """
    Crea la tabla DynamoDB si no existe (solo en local).
    Evita modificar tablas en producción a menos que se habilite explícitamente.
    """
    if not AUTO_CREATE_TABLE:
        return

    client = table.meta.client
    try:
        client.describe_table(TableName=TABLE_NAME)
        return
    except client.exceptions.ResourceNotFoundException:
        pass

    client.create_table(
        TableName=TABLE_NAME,
        AttributeDefinitions=[{"AttributeName": "id", "AttributeType": "S"}],
        KeySchema=[{"AttributeName": "id", "KeyType": "HASH"}],
        BillingMode="PAY_PER_REQUEST",
    )
    client.get_waiter("table_exists").wait(TableName=TABLE_NAME)


def from_lambda_response(resp: Dict[str, Any]) -> Any:
    """Convierte la respuesta estilo Lambda en datos/errores para FastAPI."""
    status = resp.get("statusCode", 500)
    raw_body = resp.get("body", {})

    try:
        body = json.loads(raw_body) if isinstance(raw_body, str) else raw_body
    except json.JSONDecodeError:
        body = raw_body

    if status >= 400:
        detail = body.get("error") if isinstance(body, dict) else body
        raise HTTPException(status_code=status, detail=detail or "Error en la operación")

    return body


ensure_table()

app = FastAPI(title="TodoList API (local)", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health() -> Dict[str, str]:
    return {"status": "ok"}


@app.get("/todos")
def list_todos() -> Any:
    return from_lambda_response(handler.get_todos())


@app.post("/todos")
def create_todo(data: Dict[str, Any]) -> Any:
    return from_lambda_response(handler.create_todo(data))


@app.get("/todos/{todo_id}")
def get_todo(todo_id: str) -> Any:
    return from_lambda_response(handler.get_todo(todo_id))


@app.put("/todos/{todo_id}")
def update_todo(todo_id: str, data: Dict[str, Any]) -> Any:
    return from_lambda_response(handler.update_todo(todo_id, data))


@app.delete("/todos/{todo_id}")
def delete_todo(todo_id: str) -> Any:
    return from_lambda_response(handler.delete_todo(todo_id))
