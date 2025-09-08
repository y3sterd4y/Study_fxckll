# 🎓 StudyAI - Plataforma de Estudio Inteligente

Una plataforma web completa para gestionar materias universitarias y generar contenido educativo con inteligencia artificial.

## ✨ Características

- **📚 Gestión de Materias**: Crea y organiza tus materias universitarias
- **🗂️ Estructura Jerárquica**: Organiza temas y subtemas de manera lógica
- **🤖 Generación con IA**: Crea contenido educativo usando Google Gemini y otros modelos a través de OpenRouter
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
- **Node.js** con **Express** y TypeScript
- **SQLite3** como base de datos
- **Google Generative AI SDK** para la IA

## 🔧 Instalación

Consulta la [GUIA_INSTALACION.md](GUIA_INSTALACION.md) para ver las instrucciones detalladas.

## ⚙️ Configuración

1.  **Backend**: 
    - Copia `.env.example` a `.env` en la carpeta `server`.
    - No necesitas API keys en este archivo, pero sí puedes configurar el puerto.

2.  **Frontend**: 
    - No requiere archivo `.env`.
    - La configuración de la API de IA (Google, OpenRouter) se realiza directamente en la interfaz web, en la sección de **Configuración**.

## ▶️ Uso

1.  Inicia el backend desde la carpeta `server`:
    ```bash
    npm install
    npm run dev
    ```

2.  Inicia el frontend desde la carpeta `client`:
    ```bash
    npm install
    npm run dev
    ```

3.  Abre tu navegador en `http://localhost:5173` (o el puerto que hayas configurado).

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
