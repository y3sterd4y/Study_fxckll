# 🚀 Instrucciones Rápidas - StudyAI Platform

## ⚡ Inicio Rápido

### 1. Instalar Dependencias
```bash
npm run install:all
```

### 2. Ejecutar la Aplicación

**Windows (Recomendado):**
```bash
start.bat
```

**PowerShell:**
```bash
.\start.ps1
```

**Manual:**
```bash
# Terminal 1
cd server && npm run dev

# Terminal 2  
cd client && npm run dev
```

### 3. Acceder
- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:3001

## 🔧 Configuración de IA

1. Ve a **Configuración** en la aplicación
2. Agrega tu **API Key de OpenAI**
3. Configura el modelo (GPT-3.5 o GPT-4)
4. ¡Listo para generar contenido!

## 📚 Primeros Pasos

1. **Crear Materia**: Dashboard → Nueva Materia
2. **Agregar Temas**: Gestionar → Nuevo Tema
3. **Agregar Subtemas**: Dentro de cada tema
4. **Generar Contenido**: Espacio de Estudio → Generar con IA
5. **Editar y Guardar**: Editor → Guardar Final

## 🆘 Solución de Problemas

### Error de Puerto en Uso
```bash
# Matar procesos Node
Get-Process -Name node | Stop-Process -Force
```

### Error de Dependencias
```bash
# Limpiar e instalar
rm -rf node_modules
npm run install:all
```

### Error de Base de Datos
```bash
# Eliminar y recrear
rm -rf server/data/
npm run dev
```

## 📞 Soporte

- **Documentación completa**: README.md
- **Guía de instalación**: GUIA_INSTALACION.md
- **Issues**: GitHub Issues

---

**¡Disfruta estudiando con StudyAI! 🎓✨**

