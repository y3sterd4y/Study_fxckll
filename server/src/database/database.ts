import sqlite3 from 'sqlite3';
import fs from 'fs';
import path from 'path';

class Database {
  private db: sqlite3.Database | null = null;
  private dbPath: string;

  constructor() {
    this.dbPath = path.join(__dirname, '../../data/study_ai.db');
    this.ensureDataDirectory();
  }

  private ensureDataDirectory(): void {
    const dataDir = path.dirname(this.dbPath);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
  }

  public async initialize(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.db = new sqlite3.Database(this.dbPath, async (err) => {
        if (err) {
          console.error('Error al conectar con la base de datos', err);
          return reject(err);
        }
        console.log('Conectado a la base de datos SQLite.');

        try {
          const schemaPath = path.join(__dirname, 'schema.sql');
          const schema = fs.readFileSync(schemaPath, 'utf8');
          
          await this.exec(schema);
          console.log('✅ Base de datos inicializada correctamente');
          resolve();
        } catch (initError) {
          console.error('Error al inicializar la base de datos:', initError);
          reject(initError);
        }
      });
    });
  }

  private checkDb(): void {
    if (!this.db) {
      throw new Error('La base de datos no está inicializada. Llama a initialize() primero.');
    }
  }

  // Métodos para ejecutar consultas
  public async run(sql: string, params: any[] = []): Promise<sqlite3.RunResult> {
    this.checkDb();
    return new Promise((resolve, reject) => {
      this.db!.run(sql, params, function(err) {
        if (err) {
          reject(err);
        } else {
          resolve(this);
        }
      });
    });
  }

  public async get(sql: string, params: any[] = []): Promise<any> {
    this.checkDb();
    return new Promise((resolve, reject) => {
      this.db!.get(sql, params, (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  }

  public async all(sql: string, params: any[] = []): Promise<any[]> {
    this.checkDb();
    return new Promise((resolve, reject) => {
      this.db!.all(sql, params, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }

  public async exec(sql: string): Promise<void> {
    this.checkDb();
    return new Promise((resolve, reject) => {
      this.db!.exec(sql, (err) => {
        if (err) {
          reject(err);
        } else {
          resolve();
        }
      });
    });
  }

  // Métodos específicos de la aplicación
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

      for (const subtopic of topic.subtopics) {
        // REVERT: Remove the 'has_content' logic and return to the simple query.
        subtopic.sub_subtopics = await this.all(`
          SELECT sst.*
          FROM sub_subtopics sst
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
    await this.run('DELETE FROM content WHERE sub_subtopic_id = ? AND is_temporary = 1', [subSubtopicId]);
    await this.run(`
      INSERT INTO content (sub_subtopic_id, content_text, content_type, ai_generated, is_temporary)
      VALUES (?, ?, 'markdown', 1, 1)
    `, [subSubtopicId, content]);
  }

  public async savePermanentContent(subSubtopicId: number, content: string): Promise<void> {
    await this.run('DELETE FROM content WHERE sub_subtopic_id = ? AND is_temporary = 1', [subSubtopicId]);
    await this.run('DELETE FROM content WHERE sub_subtopic_id = ? AND is_temporary = 0', [subSubtopicId]);
    await this.run(`
      INSERT INTO content (sub_subtopic_id, content_text, content_type, ai_generated, is_temporary)
      VALUES (?, ?, 'markdown', 1, 0)
    `, [subSubtopicId, content]);
  }

  public async getAIConfig(): Promise<any> {
    const config = await this.get('SELECT * FROM ai_config ORDER BY id DESC LIMIT 1');
    if (config) {
      return config;
    }
    return {
      provider: 'google',
      api_key: '',
      model: 'gemini-1.5-pro-latest',
      max_tokens: 4096,
      temperature: 0.7,
      base_url: ''
    };
  }

  public async saveAIConfig(config: any): Promise<void> {
    await this.run('DELETE FROM ai_config');
    
    const { provider, api_key, model, max_tokens, temperature, base_url } = config;
    await this.run(`
      INSERT INTO ai_config (provider, api_key, model, max_tokens, temperature, base_url, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    `, [provider, api_key, model, max_tokens, temperature, base_url]);
  }

  public close(): Promise<void> {
    this.checkDb();
    return new Promise((resolve, reject) => {
      this.db!.close((err) => {
        if (err) {
          reject(err);
        } else {
          resolve();
        }
      });
    });
  }
}

export default new Database();
