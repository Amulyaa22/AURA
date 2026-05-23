import dataset from '../../skillgap_ai_dataset.json';

// Export the full dataset
export const fullDataset = dataset;

// Get all domains
export const getDomains = () => dataset.domains;

// Get domain by ID
export const getDomainById = (domainId) => {
  return dataset.domains.find(d => d.id === domainId);
};

// Get technologies for a specific domain
export const getTechnologiesByDomain = (domainId) => {
  if (!domainId) return [];
  
  // Normalize domainId to handle cases where it might be passed as 'pl' instead of 'domain_pl'
  const normalizedId = domainId.startsWith('domain_') ? domainId : `domain_${domainId}`;
  
  const techs = dataset.technologies.filter(t => 
    t.domain_id === domainId || t.domain_id === normalizedId
  );

  // If no technologies found, check if the domain exists but has no techs yet
  if (techs.length === 0) {
    console.warn(`No technologies found for domain: ${domainId}`);
  }
  
  return techs;
};

// Get technology by ID
export const getTechnologyById = (techId) => {
  return dataset.technologies.find(t => t.id === techId);
};

// Get all technologies
export const getAllTechnologies = () => dataset.technologies;

// Helper to shuffle array
const shuffle = (array) => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

// Get questions for specific technologies
export const getQuestionsByTechnologies = (techIds, maxQuestionsPerTech = 10) => {
  if (!techIds || techIds.length === 0) return [];
  
  let selectedQuestions = [];
  const domainIds = new Set();
  
  // 1. Try to get questions for the specific technologies
  techIds.forEach(techId => {
    const normalizedTechId = techId.startsWith('tech_') ? techId : `tech_${techId}`;
    const techQuestions = dataset.questions.filter(
      q => q.technology_id === techId || q.technology_id === normalizedTechId
    );
    
    if (techQuestions.length > 0) {
      domainIds.add(techQuestions[0].domain_id);
      const shuffled = shuffle(techQuestions);
      selectedQuestions = [...selectedQuestions, ...shuffled.slice(0, maxQuestionsPerTech)];
    } else {
      const tech = dataset.technologies.find(t => t.id === techId || t.id === normalizedTechId);
      if (tech) domainIds.add(tech.domain_id);
    }
  });

  // 2. Supplement with other questions from the same domains if we have < 10 questions total
  // (We want a larger pool for variety even if min is 5)
  if (selectedQuestions.length < 10 && domainIds.size > 0) {
    const existingIds = new Set(selectedQuestions.map(q => q.id));
    const domainQuestions = dataset.questions.filter(
      q => domainIds.has(q.domain_id) && !existingIds.has(q.id)
    );
    
    const needed = 10 - selectedQuestions.length;
    const extra = shuffle(domainQuestions).slice(0, needed);
    selectedQuestions = [...selectedQuestions, ...extra];
  }

  // 3. GLOBAL FALLBACK: If we still have < 10 questions (rare but possible with current dataset),
  // pull from the entire dataset to ensure variety and different questions every time.
  if (selectedQuestions.length < 10) {
    const existingIds = new Set(selectedQuestions.map(q => q.id));
    const allOtherQuestions = dataset.questions.filter(q => !existingIds.has(q.id));
    
    const needed = 10 - selectedQuestions.length;
    const extra = shuffle(allOtherQuestions).slice(0, needed);
    selectedQuestions = [...selectedQuestions, ...extra];
  }
  
  // Return a shuffled subset of the pool
  return shuffle(selectedQuestions);
};

// Get questions by domain
export const getQuestionsByDomain = (domainId, maxQuestions = 10) => {
  const domainQuestions = dataset.questions.filter(
    q => q.domain_id === domainId
  );
  
  // Shuffle and return maxQuestions
  return shuffle(domainQuestions).slice(0, maxQuestions);
};

// Get concepts for specific technology
export const getConceptsByTechnology = (techId) => {
  if (!techId) return [];
  
  // Normalize techId
  const normalizedTechId = techId.startsWith('tech_') ? techId : `tech_${techId}`;
  
  return dataset.concepts.filter(
    c => c.technology_id === techId || c.technology_id === normalizedTechId
  );
};

// Get all concepts
export const getAllConcepts = () => dataset.concepts;

// Get roadmap for specific technology
export const getRoadmapByTechnology = (techId) => {
  return dataset.roadmaps.find(r => r.technology_id === techId);
};

// Centralized roadmap generation with adaptive logic
export const generateRoadmapData = (techId, accuracy = 0) => {
  // Normalize techId for comparison
  const normalizedTechId = techId?.startsWith('tech_') ? techId : `tech_${techId}`;
  
  // Fallback to a default tech if not found to avoid empty roadmaps
  let roadmap = dataset.roadmaps.find(r => r.technology_id === techId || r.technology_id === normalizedTechId);
  
  if (!roadmap) {
    roadmap = dataset.roadmaps.find(r => r.technology_id === 'tech_c') || dataset.roadmaps[0];
  }
  if (!roadmap) return null;
  
  const weeks = [];
  const weekKeys = ['week1', 'week2', 'week3', 'week4'];
  const weekTitles = [
    'Foundation & Core Concepts',
    'Intermediate Concepts', 
    'Advanced Topics & Integration',
    'Mastery & Specialization'
  ];
  
  // Adaptive logic
  let startWeek = 0;
  let recommendation = "";

  if (accuracy >= 85) {
    startWeek = 1; 
    recommendation = "High proficiency detected. Foundation modules condensed. Focusing on Architecture & Advanced Patterns.";
  } else if (accuracy >= 65) {
    recommendation = "Intermediate baseline established. Focusing on integration and optimization patterns.";
  } else if (accuracy >= 40) {
    recommendation = "Foundational knowledge verified. Strengthening core intermediate concepts.";
  } else {
    recommendation = "Critical gaps identified in foundations. Prioritizing core syntax and memory safety.";
  }
  
  weekKeys.forEach((key, index) => {
    if (roadmap.roadmap[key] && index >= startWeek) {
      const days = roadmap.roadmap[key].map((task, dayIndex) => ({
        day: (index - startWeek) * 7 + dayIndex + 1,
        task,
        completed: false
      }));
      
      weeks.push({
        week: index + 1,
        title: weekTitles[index],
        days
      });
    }
  });
  
  return { weeks, technology: roadmap.technology, recommendation };
};

// Format questions for the QuestionEngine
export const formatQuestionsForEngine = (questions) => {
  return questions.map(q => {
    // Find correct answer index with normalized comparison
    const options = q.options || [];
    const correctAnswerIndex = options.findIndex(opt => 
      opt?.toString().trim().toLowerCase() === q.correct_answer?.toString().trim().toLowerCase()
    );

    return {
      id: q.id,
      text: q.question,
      options: options,
      correctAnswer: correctAnswerIndex !== -1 ? correctAnswerIndex : 0,
      explanation: q.explanation,
      difficulty: q.difficulty,
      concept: q.concept,
      tags: q.tags,
      weight: q.weight,
      technologyId: q.technology_id,
      domainId: q.domain_id
    };
  });
};

// Calculate difficulty distribution
export const getDifficultyDistribution = (questions) => {
  const distribution = { easy: 0, medium: 0, hard: 0 };
  questions.forEach(q => {
    if (q.difficulty in distribution) {
      distribution[q.difficulty]++;
    }
  });
  return distribution;
};

// Get tech name by ID
export const getTechNameById = (techId) => {
  const tech = dataset.technologies.find(t => t.id === techId);
  return tech ? tech.name : techId;
};

// Get all tech IDs for a domain
export const getTechIdsByDomain = (domainId) => {
  return dataset.technologies
    .filter(t => t.domain_id === domainId)
    .map(t => t.id);
};
