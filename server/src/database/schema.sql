-- Base de datos para la plataforma de estudio con IA

-- Tabla de materias
CREATE TABLE IF NOT EXISTS subjects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    color TEXT DEFAULT '#3B82F6',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de temas principales
CREATE TABLE IF NOT EXISTS topics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    subject_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    order_index INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (subject_id) REFERENCES subjects (id) ON DELETE CASCADE
);

-- Tabla de subtemas (nivel 2)
CREATE TABLE IF NOT EXISTS subtopics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    topic_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    order_index INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (topic_id) REFERENCES topics (id) ON DELETE CASCADE
);

-- Tabla de sub-subtemas (nivel 3 - solo estos pueden generar contenido)
CREATE TABLE IF NOT EXISTS sub_subtopics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    subtopic_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    order_index INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (subtopic_id) REFERENCES subtopics (id) ON DELETE CASCADE
);

-- Tabla de contenido generado por IA (solo para sub-subtemas)
CREATE TABLE IF NOT EXISTS content (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sub_subtopic_id INTEGER NOT NULL,
    content_text TEXT NOT NULL,
    content_type TEXT DEFAULT 'markdown', -- markdown, html, plain
    ai_generated BOOLEAN DEFAULT 1,
    is_temporary BOOLEAN DEFAULT 0, -- Para contenido en memoria temporal
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (sub_subtopic_id) REFERENCES sub_subtopics (id) ON DELETE CASCADE
);

-- Tabla de configuración de IA
DROP TABLE IF EXISTS ai_config;
CREATE TABLE ai_config (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    provider TEXT NOT NULL DEFAULT 'openai', -- 'openai', 'google', 'openrouter'
    api_key TEXT,
    model TEXT,
    max_tokens INTEGER DEFAULT 2000,
    temperature REAL DEFAULT 0.7,
    base_url TEXT, -- Para proveedores como OpenRouter
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Poblar con una configuración inicial si la tabla está vacía
INSERT INTO ai_config (provider, model) 
SELECT 'openai', 'gpt-3.5-turbo'
WHERE NOT EXISTS (SELECT 1 FROM ai_config);


-- Índices para mejorar el rendimiento
CREATE INDEX IF NOT EXISTS idx_topics_subject_id ON topics(subject_id);
CREATE INDEX IF NOT EXISTS idx_subtopics_topic_id ON subtopics(topic_id);
CREATE INDEX IF NOT EXISTS idx_sub_subtopics_subtopic_id ON sub_subtopics(subtopic_id);
CREATE INDEX IF NOT EXISTS idx_content_sub_subtopic_id ON content(sub_subtopic_id);
CREATE INDEX IF NOT EXISTS idx_content_temporary ON content(is_temporary);

-- Triggers para actualizar el campo updated_at
CREATE TRIGGER IF NOT EXISTS update_subjects_updated_at
AFTER UPDATE ON subjects
FOR EACH ROW
BEGIN
    UPDATE subjects SET updated_at = CURRENT_TIMESTAMP WHERE id = OLD.id;
END;

CREATE TRIGGER IF NOT EXISTS update_topics_updated_at
AFTER UPDATE ON topics
FOR EACH ROW
BEGIN
    UPDATE topics SET updated_at = CURRENT_TIMESTAMP WHERE id = OLD.id;
END;

CREATE TRIGGER IF NOT EXISTS update_subtopics_updated_at
AFTER UPDATE ON subtopics
FOR EACH ROW
BEGIN
    UPDATE subtopics SET updated_at = CURRENT_TIMESTAMP WHERE id = OLD.id;
END;

CREATE TRIGGER IF NOT EXISTS update_sub_subtopics_updated_at
AFTER UPDATE ON sub_subtopics
FOR EACH ROW
BEGIN
    UPDATE sub_subtopics SET updated_at = CURRENT_TIMESTAMP WHERE id = OLD.id;
END;

CREATE TRIGGER IF NOT EXISTS update_content_updated_at
AFTER UPDATE ON content
FOR EACH ROW
BEGIN
    UPDATE content SET updated_at = CURRENT_TIMESTAMP WHERE id = OLD.id;
END;


