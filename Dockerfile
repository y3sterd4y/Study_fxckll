# Dockerfile para StudyAI Platform

# Etapa de construcción
FROM node:18-alpine AS builder

# Establecer directorio de trabajo
WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./
COPY client/package*.json ./client/
COPY server/package*.json ./server/

# Instalar dependencias
RUN npm ci --only=production

# Copiar código fuente
COPY . .

# Construir la aplicación
RUN npm run build

# Etapa de producción
FROM node:18-alpine AS production

# Instalar dumb-init para manejo de señales
RUN apk add --no-cache dumb-init

# Crear usuario no-root
RUN addgroup -g 1001 -S nodejs
RUN adduser -S studyai -u 1001

# Establecer directorio de trabajo
WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./
COPY client/package*.json ./client/
COPY server/package*.json ./server/

# Instalar solo dependencias de producción
RUN npm ci --only=production && npm cache clean --force

# Copiar aplicación construida
COPY --from=builder --chown=studyai:nodejs /app/client/dist ./client/dist
COPY --from=builder --chown=studyai:nodejs /app/server/dist ./server/dist
COPY --from=builder --chown=studyai:nodejs /app/server/src/database/schema.sql ./server/src/database/schema.sql

# Crear directorio para base de datos
RUN mkdir -p /app/server/data && chown studyai:nodejs /app/server/data

# Cambiar a usuario no-root
USER studyai

# Exponer puerto
EXPOSE 3001

# Variables de entorno por defecto
ENV NODE_ENV=production
ENV PORT=3001

# Comando de inicio
ENTRYPOINT ["dumb-init", "--"]
CMD ["npm", "start"]

