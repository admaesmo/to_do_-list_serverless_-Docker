# Frontend - Aplicación ToDo List

## Descripción

Frontend React de la aplicación ToDo List, desarrollado con Vite, Tailwind CSS y componentes de shadcn/ui. Proporciona una interfaz moderna y responsiva para gestionar tareas.

## Características

- ✅ Interfaz moderna y responsiva
- ✅ Tema claro/oscuro
- ✅ Indicador de progreso circular
- ✅ Búsqueda y filtrado de tareas
- ✅ Animaciones suaves
- ✅ Validación de entrada en cliente
- ✅ Integración con API REST

## Requisitos

- Node.js 22+
- pnpm 10+

## Instalación

```bash
# Instalar dependencias
pnpm install

# Configurar variables de entorno
echo "VITE_API_URL=http://localhost:3001" > .env.local
```

## Desarrollo

```bash
# Iniciar servidor de desarrollo
pnpm dev

# Acceder a http://localhost:3000
```

## Build para Producción

```bash
# Construir aplicación
pnpm build

# Archivos generados en: dist/

# Previsualizar build
pnpm preview
```

## Estructura del Proyecto

```
client/
├── src/
│   ├── pages/
│   │   ├── Home.tsx          # Página principal
│   │   └── NotFound.tsx      # Página 404
│   ├── components/
│   │   ├── ui/               # Componentes shadcn/ui
│   │   └── ErrorBoundary.tsx # Manejo de errores
│   ├── contexts/
│   │   └── ThemeContext.tsx  # Contexto de tema
│   ├── App.tsx               # Componente raíz
│   ├── main.tsx              # Punto de entrada
│   └── index.css             # Estilos globales
├── public/                   # Activos estáticos
└── index.html               # HTML principal
```

## Variables de Entorno

```
VITE_API_URL=http://localhost:3001  # URL de la API backend
NODE_ENV=development                 # Entorno
```

## Scripts Disponibles

```bash
pnpm dev       # Iniciar servidor de desarrollo
pnpm build     # Construir para producción
pnpm preview   # Previsualizar build
pnpm check     # Verificar tipos TypeScript
pnpm format    # Formatear código
```

## Despliegue en S3

```bash
# Construir
pnpm build

# Subir a S3
aws s3 sync dist/ s3://todolist-frontend-prod-123456789/ --delete

# Invalidar caché de CloudFront (si aplica)
aws cloudfront create-invalidation --distribution-id E123456 --paths "/*"
```

## Tecnologías

- **React 19** - Framework UI
- **Vite 7** - Build tool
- **TypeScript** - Lenguaje
- **Tailwind CSS 4** - Estilos
- **shadcn/ui** - Componentes
- **Wouter** - Enrutamiento
- **Lucide React** - Iconografía

## Notas de Diseño

La interfaz sigue el enfoque de **Minimalismo Productivo**:
- Paleta limpia (blanco, grises, azul cobalto)
- Tipografía jerárquica (Playfair Display + Poppins)
- Espacios amplios para respiración visual
- Animaciones suaves que comunican estado
- Indicadores visuales claros de progreso

## Troubleshooting

### Error: "Cannot find module '@/components/ui/...'"

```bash
# Reinstalar dependencias
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

### API no responde

1. Verificar que el backend está corriendo: `curl http://localhost:3001/todos`
2. Verificar `VITE_API_URL` en `.env.local`
3. Revisar consola del navegador para errores de CORS

### Build muy lento

```bash
# Limpiar caché
rm -rf dist .vite

# Reconstruir
pnpm build
```

## Soporte

Para problemas o preguntas, consultar:
- [Vite Documentation](https://vitejs.dev/)
- [React Documentation](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [shadcn/ui](https://ui.shadcn.com/)
