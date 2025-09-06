# 🎓 StudyAI - Plataforma de Estudio Inteligente

Una plataforma web completa para gestionar materias universitarias y generar contenido educativo con inteligencia artificial.

## ✨ Características

- **📚 Gestión de Materias**: Crea y organiza tus materias universitarias
- **🗂️ Estructura Jerárquica**: Organiza temas y subtemas de manera lógica
- **🤖 Generación con IA**: Crea contenido educativo usando OpenAI
- **✏️ Editor Avanzado**: Editor Markdown con vista previa en tiempo real
- **💾 Memoria Temporal**: Edita contenido antes de guardarlo permanentemente
- **🎨 Interfaz Moderna**: Diseño limpio y responsivo con Tailwind CSS
- **⚡ Tiempo Real**: Actualizaciones instantáneas y sincronización

## 🚀 Tecnologías

### Frontend
- **React 18** con TypeScript
- **Tailwind CSS** para estilos
- **Monaco Editor** (editor de VS Code)
- **React Markdown** para renderizado
- **React Router** para navegación
- **Axios** para peticiones HTTP

### Backend
- **Node.js** con Express
- **TypeScript** para tipado
- **SQLite** como base de datos
- **OpenAI API** para generación de contenido
- **Joi** para validación de datos

## 📦 Instalación

### Prerrequisitos
- Node.js 18+ 
- npm o yarn
- API Key de OpenAI

### Pasos de instalación

1. **Clonar el repositorio**
```bash
git clone <tu-repositorio>
cd study-ai-platform
```

2. **Instalar dependencias**
```bash
npm run install:all
```

3. **Configurar variables de entorno**
```bash
# Los archivos .env se crean automáticamente con valores por defecto
# Puedes editarlos después si necesitas cambiar la configuración
```

4. **Ejecutar la aplicación**

**Opción 1: Script automático (Recomendado)**
```bash
# En Windows
start.bat

# O en PowerShell
.\start.ps1
```

**Opción 2: Manual**
```bash
# Terminal 1 - Backend
cd server
npm run dev

# Terminal 2 - Frontend  
cd client
npm run dev
```

5. **Acceder a la aplicación**
- Frontend: http://localhost:5173
- Backend API: http://localhost:3001

## 🔧 Configuración

### Variables de Entorno

Crea un archivo `.env` en la carpeta `server/`:

```env
PORT=3001
NODE_ENV=development
CLIENT_URL=http://localhost:5173
OPENAI_API_KEY=tu_api_key_aqui
DATABASE_PATH=./data/study_ai.db
```

### Configuración de OpenAI

1. Obtén tu API key en [platform.openai.com](https://platform.openai.com/api-keys)
2. Configúrala en la aplicación desde la página de Configuración
3. O agrégala directamente en el archivo `.env`

## 📖 Uso

### 1. Crear una Materia
- Ve al Dashboard
- Haz clic en "Nueva Materia"
- Completa el nombre, descripción y color
- Guarda la materia

### 2. Agregar Temas y Subtemas
- Abre la materia desde el Dashboard
- Haz clic en "Nuevo Tema" para agregar temas principales
- Dentro de cada tema, agrega subtemas específicos
- Organiza el orden usando números

### 3. Generar Contenido con IA
- Ve al espacio de estudio de la materia
- Selecciona un subtema
- Haz clic en "Generar con IA"
- Personaliza el prompt si es necesario
- Revisa y edita el contenido generado
- Guarda temporalmente o permanentemente

### 4. Estudiar
- Navega por la barra lateral
- Selecciona cualquier subtema
- Lee el contenido generado
- Edita o mejora el contenido según necesites

## 🗂️ Estructura del Proyecto

```
study-ai-platform/
├── client/                 # Frontend React
│   ├── src/
│   │   ├── components/     # Componentes reutilizables
│   │   ├── pages/         # Páginas principales
│   │   ├── lib/           # Utilidades y API
│   │   └── ...
│   └── package.json
├── server/                 # Backend Node.js
│   ├── src/
│   │   ├── routes/        # Rutas de la API
│   │   ├── database/      # Configuración de BD
│   │   └── ...
│   └── package.json
├── package.json           # Scripts principales
└── README.md
```

## 🔌 API Endpoints

### Materias
- `GET /api/subjects` - Obtener todas las materias
- `POST /api/subjects` - Crear nueva materia
- `GET /api/subjects/:id` - Obtener materia específica
- `PUT /api/subjects/:id` - Actualizar materia
- `DELETE /api/subjects/:id` - Eliminar materia

### Temas y Subtemas
- `POST /api/topics` - Crear tema
- `POST /api/topics/subtopics` - Crear subtema
- `PUT /api/topics/:id` - Actualizar tema
- `PUT /api/topics/subtopics/:id` - Actualizar subtema
- `DELETE /api/topics/:id` - Eliminar tema
- `DELETE /api/topics/subtopics/:id` - Eliminar subtema

### Contenido
- `GET /api/content/:subtopicId` - Obtener contenido
- `POST /api/content/temporary` - Guardar temporalmente
- `POST /api/content/permanent` - Guardar permanentemente
- `DELETE /api/content/temporary/:subtopicId` - Eliminar temporal

### IA
- `GET /api/ai/config` - Obtener configuración
- `POST /api/ai/config` - Guardar configuración
- `POST /api/ai/generate` - Generar contenido
- `POST /api/ai/improve` - Mejorar contenido

## 🎨 Personalización

### Colores de Materias
Puedes personalizar los colores de las materias usando códigos hexadecimales:
- Azul: `#3B82F6`
- Verde: `#10B981`
- Rojo: `#EF4444`
- Púrpura: `#8B5CF6`
- Y más...

### Modelos de IA
- **GPT-3.5 Turbo**: Más rápido y económico
- **GPT-4**: Más inteligente y costoso
- **GPT-4 Turbo**: Balanceado

## 🚀 Despliegue

### Desarrollo
```bash
npm run dev
```

### Producción
```bash
npm run build
npm start
```

### Docker (Opcional)
```bash
# Crear imagen
docker build -t study-ai .

# Ejecutar contenedor
docker run -p 3001:3001 study-ai
```

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📝 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## 🆘 Soporte

Si tienes problemas o preguntas:

1. Revisa la documentación
2. Busca en los issues existentes
3. Crea un nuevo issue con detalles del problema

## 🔮 Roadmap

- [ ] Exportar contenido a PDF
- [ ] Modo oscuro
- [ ] Colaboración en tiempo real
- [ ] Integración con más APIs de IA
- [ ] Aplicación móvil
- [ ] Sistema de usuarios
- [ ] Backup automático

---

**¡Disfruta estudiando con StudyAI! 🎓✨**
