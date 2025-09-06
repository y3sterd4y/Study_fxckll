interface TemarioItem {
  level: number;
  number: string;
  title: string;
  parentNumber?: string;
}

interface ParsedTemario {
  topics: {
    number: string;
    title: string;
    subtopics: {
      number: string;
      title: string;
      sub_subtopics: {
        number: string;
        title: string;
      }[];
    }[];
  }[];
}

export class TemarioParser {
  static parseTemario(text: string): ParsedTemario {
    const lines = text.split('\n').filter(line => line.trim());
    const items: TemarioItem[] = [];

    // Parsear cada línea
    for (const line of lines) {
      const match = line.match(/^(\d+(?:\.\d+)*)\.\s*(.+)$/);
      if (match) {
        const number = match[1];
        const title = match[2].trim();
        const level = number.split('.').length;
        
        items.push({
          level,
          number,
          title,
          parentNumber: level > 1 ? number.substring(0, number.lastIndexOf('.')) : undefined
        });
      }
    }

    // Organizar en estructura jerárquica
    const result: ParsedTemario = { topics: [] };
    const topicMap = new Map<string, any>();
    const subtopicMap = new Map<string, any>();

    for (const item of items) {
      if (item.level === 1) {
        // Tema principal
        const topic = {
          number: item.number,
          title: item.title,
          subtopics: []
        };
        result.topics.push(topic);
        topicMap.set(item.number, topic);
      } else if (item.level === 2) {
        // Subtema
        const parentTopic = topicMap.get(item.parentNumber!);
        if (parentTopic) {
          const subtopic = {
            number: item.number,
            title: item.title,
            sub_subtopics: []
          };
          parentTopic.subtopics.push(subtopic);
          subtopicMap.set(item.number, subtopic);
        }
      } else if (item.level === 3) {
        // Sub-subtema
        const parentSubtopic = subtopicMap.get(item.parentNumber!);
        if (parentSubtopic) {
          const subSubtopic = {
            number: item.number,
            title: item.title
          };
          parentSubtopic.sub_subtopics.push(subSubtopic);
        }
      }
    }

    return result;
  }

  static validateTemario(parsed: ParsedTemario): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (parsed.topics.length === 0) {
      errors.push('No se encontraron temas principales (nivel 1)');
    }

    for (const topic of parsed.topics) {
      if (topic.subtopics.length === 0) {
        errors.push(`El tema "${topic.title}" no tiene subtemas (nivel 2)`);
      }

      for (const subtopic of topic.subtopics) {
        if (subtopic.sub_subtopics.length === 0) {
          errors.push(`El subtema "${subtopic.title}" no tiene sub-subtemas (nivel 3)`);
        }
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  static getStatistics(parsed: ParsedTemario): {
    totalTopics: number;
    totalSubtopics: number;
    totalSubSubtopics: number;
  } {
    const totalTopics = parsed.topics.length;
    const totalSubtopics = parsed.topics.reduce((acc, topic) => acc + topic.subtopics.length, 0);
    const totalSubSubtopics = parsed.topics.reduce((acc, topic) => 
      acc + topic.subtopics.reduce((subAcc, subtopic) => subAcc + subtopic.sub_subtopics.length, 0), 0
    );

    return {
      totalTopics,
      totalSubtopics,
      totalSubSubtopics
    };
  }
}

