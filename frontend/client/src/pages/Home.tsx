import { useState, useEffect } from 'react';
import { Plus, Trash2, CheckCircle2, Circle, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

interface Todo {
  id: string;
  text: string;
  checked: boolean;
  createdAt: string;
  updatedAt: string;
}

// Configuración de la API
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTodoText, setNewTodoText] = useState('');
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');

  // Cargar tareas al montar el componente
  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/todos`);
      if (response.ok) {
        const data = await response.json();
        setTodos(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Error fetching todos:', error);
    } finally {
      setLoading(false);
    }
  };

  const createTodo = async () => {
    if (!newTodoText.trim()) return;

    try {
      const response = await fetch(`${API_BASE_URL}/todos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: newTodoText }),
      });

      if (response.ok) {
        const newTodo = await response.json();
        setTodos([newTodo, ...todos]);
        setNewTodoText('');
      }
    } catch (error) {
      console.error('Error creating todo:', error);
    }
  };

  const toggleTodo = async (id: string, checked: boolean) => {
    try {
      const response = await fetch(`${API_BASE_URL}/todos/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ checked: !checked }),
      });

      if (response.ok) {
        setTodos(todos.map(t => t.id === id ? { ...t, checked: !checked } : t));
      }
    } catch (error) {
      console.error('Error updating todo:', error);
    }
  };

  const deleteTodo = async (id: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/todos/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setTodos(todos.filter(t => t.id !== id));
      }
    } catch (error) {
      console.error('Error deleting todo:', error);
    }
  };

  // Filtrar tareas según búsqueda y filtro
  const filteredTodos = todos.filter(todo => {
    const matchesSearch = todo.text.toLowerCase().includes(searchQuery.toLowerCase());
    if (filter === 'active') return matchesSearch && !todo.checked;
    if (filter === 'completed') return matchesSearch && todo.checked;
    return matchesSearch;
  });

  const completedCount = todos.filter(t => t.checked).length;
  const totalCount = todos.length;
  const progressPercent = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-50">
        <div className="container flex items-center justify-between py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-display text-foreground">ToDo List</h1>
          </div>
          
          {/* Indicador de progreso */}
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-small text-muted-foreground">{completedCount} de {totalCount}</p>
              <p className="text-xs text-muted-foreground">completadas</p>
            </div>
            <div className="relative w-12 h-12">
              <svg className="w-12 h-12 transform -rotate-90" viewBox="0 0 48 48">
                <circle
                  cx="24"
                  cy="24"
                  r="20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="text-border"
                />
                <circle
                  cx="24"
                  cy="24"
                  r="20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeDasharray={`${2 * Math.PI * 20}`}
                  strokeDashoffset={`${2 * Math.PI * 20 * (1 - progressPercent / 100)}`}
                  className="text-primary transition-all duration-300"
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-foreground">
                {progressPercent}%
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-8">
        <div className="max-w-2xl mx-auto">
          {/* Input Nueva Tarea */}
          <Card className="p-6 mb-8 shadow-sm">
            <div className="flex gap-3">
              <Input
                type="text"
                placeholder="Agrega una nueva tarea..."
                value={newTodoText}
                onChange={(e) => setNewTodoText(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && createTodo()}
                className="flex-1 bg-input border-border text-foreground placeholder:text-muted-foreground"
              />
              <Button
                onClick={createTodo}
                className="bg-primary hover:bg-primary/90 text-white gap-2"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Agregar</span>
              </Button>
            </div>
          </Card>

          {/* Filtros */}
          <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
            {(['all', 'active', 'completed'] as const).map(f => (
              <Button
                key={f}
                variant={filter === f ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter(f)}
                className={filter === f ? 'bg-primary text-white' : 'border-border text-foreground hover:bg-muted'}
              >
                {f === 'all' && 'Todas'}
                {f === 'active' && 'Activas'}
                {f === 'completed' && 'Completadas'}
              </Button>
            ))}
          </div>

          {/* Búsqueda */}
          <div className="mb-6 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Buscar tareas..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-input border-border text-foreground placeholder:text-muted-foreground"
            />
          </div>

          {/* Lista de Tareas */}
          <div className="space-y-2">
            {loading ? (
              <div className="text-center py-8 text-muted-foreground">
                Cargando tareas...
              </div>
            ) : filteredTodos.length === 0 ? (
              <div className="text-center py-12">
                <Circle className="w-12 h-12 text-border mx-auto mb-4 opacity-50" />
                <p className="text-muted-foreground">
                  {searchQuery ? 'No se encontraron tareas' : 'No hay tareas aún'}
                </p>
                <p className="text-small text-muted-foreground mt-1">
                  {!searchQuery && 'Crea una nueva tarea para comenzar'}
                </p>
              </div>
            ) : (
              filteredTodos.map((todo, index) => (
                <div
                  key={todo.id}
                  className="animate-slide-in-up"
                  style={{ animationDelay: `${index * 30}ms` }}
                >
                  <Card className="p-4 card-hover border-l-4 border-l-primary/0 hover:border-l-primary transition-colors">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => toggleTodo(todo.id, todo.checked)}
                        className="flex-shrink-0 transition-colors duration-150"
                      >
                        {todo.checked ? (
                          <CheckCircle2 className="w-6 h-6 text-primary" />
                        ) : (
                          <Circle className="w-6 h-6 text-border hover:text-primary" />
                        )}
                      </button>
                      
                      <div className="flex-1 min-w-0">
                        <p
                          className={`text-body break-words transition-all duration-200 ${
                            todo.checked
                              ? 'text-muted-foreground line-through'
                              : 'text-foreground'
                          }`}
                        >
                          {todo.text}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(todo.createdAt).toLocaleDateString('es-ES')}
                        </p>
                      </div>
                      
                      <button
                        onClick={() => deleteTodo(todo.id)}
                        className="flex-shrink-0 p-2 text-muted-foreground hover:text-destructive transition-colors duration-150 hover:bg-destructive/10 rounded-md"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </Card>
                </div>
              ))
            )}
          </div>

          {/* Estadísticas */}
          {totalCount > 0 && (
            <div className="mt-12 pt-8 border-t border-border">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-primary">{totalCount}</p>
                  <p className="text-small text-muted-foreground">Total</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-primary">{totalCount - completedCount}</p>
                  <p className="text-small text-muted-foreground">Pendientes</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-primary">{completedCount}</p>
                  <p className="text-small text-muted-foreground">Completadas</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card">
        <div className="container py-6 text-center text-sm text-muted-foreground">
          <p className="font-semibold text-foreground">Cloud Computing - Departamento de Ingeniería de Sistemas, Universidad de Antioquia</p>
          <p className="mt-1">Integrantes: Adrián Espinosa, John Edison Zapata, Prof. Juan Arango</p>
        </div>
      </footer>
    </div>
  );
}
