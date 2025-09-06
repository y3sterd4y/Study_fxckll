import sqlite3 from 'sqlite3';
import { promisify } from 'util';
import fs from 'fs';
import path from 'path';

class Database {
  private db: sqlite3.Database;
  private dbPath: string;

  constructor() {
    this.dbPath = path.join(__dirname, '../../data/study_ai.db');
    this.ensureDataDirectory();
    this.db = new sqlite3.Database(this.dbPath);
    this.initializeDatabase();
  }

  private ensureDataDirectory(): void {
    const dataDir = path.dirname(this.dbPath);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
  }

  private async initializeDatabase(): Promise<void> {
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    // Ejecutar el schema SQL
    const statements = schema.split(';').filter(stmt => stmt.trim());
    for (const statement of statements) {
      if (statement.trim()) {
        await this.run(statement.trim());
      }
    }
    
    console.log('✅ Base de datos inicializada correctamente');
  }

  // Métodos para ejecutar consultas
  public async run(sql: string, params: any[] = []): Promise<sqlite3.RunResult> {
    return new Promise((resolve, reject) => {
      this.db.run(sql, params, function(err) {
        if (err) {
          reject(err);
        } else {
          resolve(this);
        }
      });
    });
  }

  public async get(sql: string, params: any[] = []): Promise<any> {
    return new Promise((resolve, reject) => {
      this.db.get(sql, params, (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  }

  public async all(sql: string, params: any[] = []): Promise<any[]> {
    return new Promise((resolve, reject) => {
      this.db.all(sql, params, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }

  // Métodos específicos para la aplicación
  public async getSubjects(): Promise<any[]> {
    return await this.all(`
      SELECT s.*, 
             COUNT(t.id) as topics_count,
             COUNT(st.id) as subtopics_count
      FROM subjects s
      LEFT JOIN topics t ON s.id = t.subject_id
      LEFT JOIN subtopics st ON t.id = st.topic_id
      GROUP BY s.id
      ORDER BY s.created_at DESC
    `);
  }

  public async getSubjectWithTopics(subjectId: number): Promise<any> {
    const subject = await this.get('SELECT * FROM subjects WHERE id = ?', [subjectId]);
    if (!subject) return null;

    const topics = await this.all(`
      SELECT t.*, 
             COUNT(DISTINCT st.id) as subtopics_count,
             COUNT(DISTINCT sst.id) as sub_subtopics_count
      FROM topics t
      LEFT JOIN subtopics st ON t.id = st.topic_id
      LEFT JOIN sub_subtopics sst ON st.id = sst.subtopic_id
      WHERE t.subject_id = ?
      GROUP BY t.id
      ORDER BY t.order_index, t.created_at
    `, [subjectId]);

    // Obtener subtemas para cada tema
    for (const topic of topics) {
      topic.subtopics = await this.all(`
        SELECT st.*, 
               COUNT(sst.id) as sub_subtopics_count
        FROM subtopics st
        LEFT JOIN sub_subtopics sst ON st.id = sst.subtopic_id
        WHERE st.topic_id = ?
        GROUP BY st.id
        ORDER BY st.order_index, st.created_at
      `, [topic.id]);

      // Obtener sub-subtemas para cada subtema
      for (const subtopic of topic.subtopics) {
        subtopic.sub_subtopics = await this.all(`
          SELECT sst.*, 
                 c.id as content_id,
                 c.content_text,
                 c.is_temporary
          FROM sub_subtopics sst
          LEFT JOIN content c ON sst.id = c.sub_subtopic_id AND c.is_temporary = 0
          WHERE sst.subtopic_id = ?
          ORDER BY sst.order_index, sst.created_at
        `, [subtopic.id]);
      }
    }

    return { ...subject, topics };
  }

  public async getContent(subSubtopicId: number): Promise<any> {
    return await this.get(`
      SELECT c.*, sst.title as sub_subtopic_title, st.title as subtopic_title, t.title as topic_title, s.name as subject_name
      FROM content c
      JOIN sub_subtopics sst ON c.sub_subtopic_id = sst.id
      JOIN subtopics st ON sst.subtopic_id = st.id
      JOIN topics t ON st.topic_id = t.id
      JOIN subjects s ON t.subject_id = s.id
      WHERE c.sub_subtopic_id = ? AND c.is_temporary = 0
      ORDER BY c.updated_at DESC
      LIMIT 1
    `, [subSubtopicId]);
  }

  public async getTemporaryContent(subSubtopicId: number): Promise<any> {
    return await this.get(`
      SELECT * FROM content 
      WHERE sub_subtopic_id = ? AND is_temporary = 1
      ORDER BY updated_at DESC
      LIMIT 1
    `, [subSubtopicId]);
  }

  public async saveTemporaryContent(subSubtopicId: number, content: string): Promise<void> {
    // Eliminar contenido temporal existente
    await this.run('DELETE FROM content WHERE sub_subtopic_id = ? AND is_temporary = 1', [subSubtopicId]);
    
    // Insertar nuevo contenido temporal
    await this.run(`
      INSERT INTO content (sub_subtopic_id, content_text, content_type, ai_generated, is_temporary)
      VALUES (?, ?, 'markdown', 1, 1)
    `, [subSubtopicId, content]);
  }

  public async savePermanentContent(subSubtopicId: number, content: string): Promise<void> {
    // Eliminar contenido temporal
    await this.run('DELETE FROM content WHERE sub_subtopic_id = ? AND is_temporary = 1', [subSubtopicId]);
    
    // Eliminar contenido permanente existente
    await this.run('DELETE FROM content WHERE sub_subtopic_id = ? AND is_temporary = 0', [subSubtopicId]);
    
    // Insertar nuevo contenido permanente
    await this.run(`
      INSERT INTO content (sub_subtopic_id, content_text, content_type, ai_generated, is_temporary)
      VALUES (?, ?, 'markdown', 1, 0)
    `, [subSubtopicId, content]);
  }

  public async getAIConfig(): Promise<any> {
    return await this.get('SELECT * FROM ai_config ORDER BY created_at DESC LIMIT 1');
  }

  public async saveAIConfig(config: any): Promise<void> {
    await this.run(`
      INSERT INTO ai_config (api_key, model, max_tokens, temperature)
      VALUES (?, ?, ?, ?)
    `, [config.apiKey, config.model, config.maxTokens, config.temperature]);
  }

  public close(): void {
    this.db.close();
  }
}

export default new Database();
