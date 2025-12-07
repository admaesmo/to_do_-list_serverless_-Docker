import json
import os
import uuid
import boto3
from datetime import datetime
from decimal import Decimal

# Inicializar el cliente de DynamoDB
dynamodb_endpoint = os.environ.get('DYNAMODB_ENDPOINT')
if dynamodb_endpoint:
    dynamodb = boto3.resource('dynamodb', endpoint_url=dynamodb_endpoint)
else:
    dynamodb = boto3.resource('dynamodb')

TABLE_NAME = os.environ.get('TODOS_TABLE', 'TodosTable-dev')
table = dynamodb.Table(TABLE_NAME)

def get_response(status_code, body):
    """Función auxiliar para construir la respuesta HTTP con CORS."""
    return {
        'statusCode': status_code,
        'headers': {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization'
        },
        'body': json.dumps(body, default=str)
    }

def create_todo(data):
    """Crea una nueva tarea en DynamoDB."""
    if 'text' not in data or not data['text'].strip():
        return get_response(400, {'error': 'El campo "text" es requerido y no puede estar vacío'})

    now = datetime.utcnow().isoformat()
    item = {
        'id': str(uuid.uuid4()),
        'text': data['text'].strip(),
        'checked': False,
        'createdAt': now,
        'updatedAt': now
    }

    try:
        table.put_item(Item=item)
        return get_response(201, item)
    except Exception as e:
        print(f"Error creating todo: {e}")
        return get_response(500, {'error': f'Error al crear la tarea: {str(e)}'})

def get_todos():
    """Obtiene todas las tareas de DynamoDB."""
    try:
        result = table.scan()
        items = result.get('Items', [])
        # Ordenar por fecha de creación (más recientes primero)
        items.sort(key=lambda x: x.get('createdAt', ''), reverse=True)
        return get_response(200, items)
    except Exception as e:
        print(f"Error fetching todos: {e}")
        return get_response(500, {'error': f'Error al obtener las tareas: {str(e)}'})

def get_todo(todo_id):
    """Obtiene una tarea específica por ID."""
    try:
        result = table.get_item(Key={'id': todo_id})
        item = result.get('Item')
        if not item:
            return get_response(404, {'error': 'Tarea no encontrada'})
        return get_response(200, item)
    except Exception as e:
        print(f"Error fetching todo: {e}")
        return get_response(500, {'error': f'Error al obtener la tarea: {str(e)}'})

def update_todo(todo_id, data):
    """Actualiza una tarea existente en DynamoDB."""
    try:
        # Verificar que la tarea existe
        result = table.get_item(Key={'id': todo_id})
        if 'Item' not in result:
            return get_response(404, {'error': 'Tarea no encontrada'})

        update_expression = 'SET '
        expression_attribute_values = {}
        expression_attribute_names = {}

        if 'text' in data and data['text'].strip():
            update_expression += '#text = :text, '
            expression_attribute_values[':text'] = data['text'].strip()
            expression_attribute_names['#text'] = 'text'

        if 'checked' in data:
            update_expression += '#checked = :checked, '
            expression_attribute_values[':checked'] = bool(data['checked'])
            expression_attribute_names['#checked'] = 'checked'

        # Siempre actualizar la fecha de modificación
        update_expression += '#updatedAt = :updatedAt'
        expression_attribute_values[':updatedAt'] = datetime.utcnow().isoformat()
        expression_attribute_names['#updatedAt'] = 'updatedAt'

        # Remover la coma final si es necesario
        update_expression = update_expression.rstrip(', ')

        result = table.update_item(
            Key={'id': todo_id},
            UpdateExpression=update_expression,
            ExpressionAttributeValues=expression_attribute_values,
            ExpressionAttributeNames=expression_attribute_names,
            ReturnValues='ALL_NEW'
        )
        return get_response(200, result['Attributes'])
    except Exception as e:
        print(f"Error updating todo: {e}")
        return get_response(500, {'error': f'Error al actualizar la tarea: {str(e)}'})

def delete_todo(todo_id):
    """Elimina una tarea de DynamoDB."""
    try:
        # Verificar que la tarea existe
        result = table.get_item(Key={'id': todo_id})
        if 'Item' not in result:
            return get_response(404, {'error': 'Tarea no encontrada'})

        table.delete_item(Key={'id': todo_id})
        return get_response(200, {'message': 'Tarea eliminada exitosamente', 'id': todo_id})
    except Exception as e:
        print(f"Error deleting todo: {e}")
        return get_response(500, {'error': f'Error al eliminar la tarea: {str(e)}'})

def lambda_handler(event, context):
    """Manejador principal de la función Lambda."""
    print(f"Event: {json.dumps(event)}")

    # Obtener información de la solicitud
    request_context = event.get('requestContext', {})
    http = request_context.get('http', {})
    http_method = http.get('method', 'GET')
    path = http.get('path', '/todos')

    # Manejar preflight OPTIONS request para CORS
    if http_method == 'OPTIONS':
        return get_response(200, {})

    # Extraer el ID de la tarea del path si existe
    todo_id = None
    path_parts = path.strip('/').split('/')
    if len(path_parts) >= 2 and path_parts[0] == 'todos' and path_parts[1]:
        todo_id = path_parts[1]

    try:
        # Rutas POST /todos - Crear nueva tarea
        if http_method == 'POST' and path == '/todos':
            body = event.get('body', '{}')
            if isinstance(body, str):
                data = json.loads(body)
            else:
                data = body
            return create_todo(data)

        # Ruta GET /todos - Obtener todas las tareas
        elif http_method == 'GET' and path == '/todos':
            return get_todos()

        # Ruta GET /todos/{id} - Obtener tarea específica
        elif http_method == 'GET' and todo_id:
            return get_todo(todo_id)

        # Ruta PUT /todos/{id} - Actualizar tarea
        elif http_method == 'PUT' and todo_id:
            body = event.get('body', '{}')
            if isinstance(body, str):
                data = json.loads(body)
            else:
                data = body
            return update_todo(todo_id, data)

        # Ruta DELETE /todos/{id} - Eliminar tarea
        elif http_method == 'DELETE' and todo_id:
            return delete_todo(todo_id)

        # Ruta no encontrada
        else:
            return get_response(404, {'error': f'Ruta {http_method} {path} no encontrada'})

    except json.JSONDecodeError as e:
        print(f"JSON decode error: {e}")
        return get_response(400, {'error': 'Cuerpo de solicitud JSON inválido'})
    except Exception as e:
        print(f"Unhandled error: {e}")
        return get_response(500, {'error': f'Error interno del servidor: {str(e)}'})
