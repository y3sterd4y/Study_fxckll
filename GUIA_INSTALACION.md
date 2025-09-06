# 🚀 Guía de Instalación - StudyAI Platform

Esta guía te ayudará a instalar y configurar StudyAI Platform en tu sistema.

## 📋 Prerrequisitos

Antes de comenzar, asegúrate de tener instalado:

- **Node.js 18 o superior** - [Descargar aquí](https://nodejs.org/)
- **npm o yarn** - Viene incluido con Node.js
- **Git** - [Descargar aquí](https://git-scm.com/)
- **API Key de OpenAI** - [Obtener aquí](https://platform.openai.com/api-keys)

### Verificar instalaciones

```bash
# Verificar Node.js
node --version  # Debe ser v18 o superior

# Verificar npm
npm --version

# Verificar Git
git --version
```

## 🔧 Instalación Paso a Paso

### 1. Clonar el Repositorio

```bash
# Clonar el proyecto
git clone <tu-repositorio-url>
cd study-ai-platform

# O si descargaste el ZIP, extrae y navega a la carpeta
```

### 2. Instalar Dependencias

```bash
# Instalar todas las dependencias (frontend, backend y raíz)
npm run install:all

# Esto ejecutará:
# - npm install (dependencias raíz)
# - cd server && npm install (dependencias backend)
# - cd client && npm install (dependencias frontend)
```

### 3. Configurar Variables de Entorno

#### Backend (Servidor)

```bash
# Copiar archivo de ejemplo
cp server/env.example server/.env

# Editar el archivo .env
nano server/.env  # o usa tu editor preferido
```

Configura el archivo `server/.env`:

```env
PORT=3001
NODE_ENV=development
CLIENT_URL=http://localhost:5173
OPENAI_API_KEY=tu_api_key_aqui
DATABASE_PATH=./data/study_ai.db
```

#### Frontend (Cliente)

```bash
# Copiar archivo de ejemplo
cp client/env.example client/.env

# Editar el archivo .env
nano client/.env
```

Configura el archivo `client/.env`:

```env
VITE_API_URL=http://localhost:3001/api
```

### 4. Obtener API Key de OpenAI

1. Ve a [platform.openai.com](https://platform.openai.com/api-keys)
2. Inicia sesión o crea una cuenta
3. Ve a "API Keys" en el menú lateral
4. Haz clic en "Create new secret key"
5. Copia la clave (comienza con `sk-`)
6. Agrégala al archivo `server/.env` o configúrala desde la aplicación

### 5. Ejecutar la Aplicación

```bash
# Ejecutar en modo desarrollo (ambos servidores)
npm run dev

# Esto iniciará:
# - Backend en http://localhost:3001
# - Frontend en http://localhost:5173
```

### 6. Verificar la Instalación

1. **Backend**: Ve a http://localhost:3001/api/health
   - Deberías ver: `{"status":"OK","message":"StudyAI Platform API funcionando correctamente"}`

2. **Frontend**: Ve a http://localhost:5173
   - Deberías ver la interfaz de StudyAI

## 🐳 Instalación con Docker (Opcional)

Si prefieres usar Docker:

```bash
# Construir la imagen
docker build -t study-ai .

# Ejecutar el contenedor
docker run -p 3001:3001 study-ai

# O usar docker-compose
docker-compose up -d
```

## 🔍 Solución de Problemas

### Error: "Cannot find module"

```bash
# Limpiar caché y reinstalar
rm -rf node_modules package-lock.json
rm -rf server/node_modules server/package-lock.json
rm -rf client/node_modules client/package-lock.json

npm run install:all
```

### Error: "Port already in use"

```bash
# Cambiar puerto en server/.env
PORT=3002  # En lugar de 3001

# O matar el proceso que usa el puerto
lsof -ti:3001 | xargs kill -9
```

### Error: "Database not found"

```bash
# La base de datos se crea automáticamente
# Si hay problemas, elimina y reinicia
rm -rf server/data/
npm run dev
```

### Error de API Key de OpenAI

1. Verifica que la API key sea correcta
2. Asegúrate de tener créditos en tu cuenta de OpenAI
3. Verifica que la API key tenga permisos para GPT-3.5/GPT-4

### Error de CORS

```bash
# Verifica que CLIENT_URL en server/.env coincida con tu frontend
CLIENT_URL=http://localhost:5173
```

## 📁 Estructura de Archivos

Después de la instalación, tu proyecto debería verse así:

```
study-ai-platform/
├── client/                 # Frontend React
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── .env
├── server/                 # Backend Node.js
│   ├── src/
│   ├── data/              # Base de datos (se crea automáticamente)
│   ├── package.json
│   └── .env
├── package.json           # Scripts principales
├── README.md
└── GUIA_INSTALACION.md
```

## 🚀 Primeros Pasos

Una vez instalado:

1. **Configura tu API Key**:
   - Ve a Configuración en la aplicación
   - Agrega tu API Key de OpenAI

2. **Crea tu primera materia**:
   - Haz clic en "Nueva Materia"
   - Completa el formulario
   - Guarda la materia

3. **Agrega temas y subtemas**:
   - Abre la materia
   - Agrega temas principales
   - Agrega subtemas a cada tema

4. **Genera contenido con IA**:
   - Ve al espacio de estudio
   - Selecciona un subtema
   - Haz clic en "Generar con IA"

## 📞 Soporte

Si tienes problemas:

1. **Revisa los logs**:
   ```bash
   # En la terminal donde ejecutas npm run dev
   # Verás logs del backend y frontend
   ```

2. **Verifica la configuración**:
   - Archivos `.env` correctos
   - API Key válida
   - Puertos disponibles

3. **Busca ayuda**:
   - Revisa los issues en GitHub
   - Crea un nuevo issue con detalles del problema

## 🎉 ¡Listo!

¡Felicitaciones! Has instalado StudyAI Platform exitosamente. Ahora puedes comenzar a crear materias y generar contenido educativo con IA.

**Próximos pasos**:
- Lee el [README.md](README.md) para conocer todas las características
- Explora la interfaz de usuario
- Crea tu primera materia universitaria
- Experimenta con la generación de contenido con IA

¡Disfruta estudiando con StudyAI! 🎓✨

