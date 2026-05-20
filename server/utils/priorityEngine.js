const HIGH_PRIORITY_KEYWORDS = [
  'urgent',
  'emergency',
  'critical',
  'immediate',
  'danger',
  'unsafe',
  'harassment',
  'violence',
  'threat',
  'accident',
  'injury',
  'fire',
  'security',
  'theft',
  'fraud',
  'abuse',
  'discrimination',
];

const MEDIUM_PRIORITY_KEYWORDS = [
  'important',
  'serious',
  'problem',
  'issue',
  'concern',
  'delay',
  'broken',
  'not working',
  'poor',
  'bad',
  'complaint',
  'dissatisfied',
];

exports.calculatePriority = (complaint, trustScore) => {
  let priorityScore = 0;

  const severityScores = { high: 40, medium: 20, low: 5 };
  priorityScore += severityScores[complaint.severity] ?? 20;

  const categoryScores = {
    safety: 20,
    infrastructure: 15,
    academic: 12,
    hostel: 10,
    canteen: 8,
    administration: 10,
    faculty: 12,
    other: 5,
  };
  priorityScore += categoryScores[complaint.category] ?? 5;

  const combinedText = `${complaint.title} ${complaint.description}`.toLowerCase();
  const highKeywordCount = HIGH_PRIORITY_KEYWORDS.filter((k) => combinedText.includes(k)).length;
  priorityScore += Math.min(highKeywordCount * 10, 30);

  const mediumKeywordCount = MEDIUM_PRIORITY_KEYWORDS.filter((k) => combinedText.includes(k)).length;
  priorityScore += Math.min(mediumKeywordCount * 2, 10);

  if (trustScore >= 70) priorityScore += 10;
  else if (trustScore >= 50) priorityScore += 5;
  else if (trustScore < 30) priorityScore -= 5;

  if (complaint.isVerified) priorityScore += 10;
  if (complaint.isAnonymous && !complaint.isVerified) priorityScore -= 5;

  if (priorityScore >= 60) return 'high';
  if (priorityScore >= 30) return 'medium';
  return 'low';
};

exports.extractTags = (title, description) => {
  const text = `${title} ${description}`.toLowerCase();
  const tags = [];

  const categoryKeywords = {
    infrastructure: ['building', 'room', 'classroom', 'lab', 'library', 'wifi', 'electricity', 'water'],
    academic: ['exam', 'assignment', 'grade', 'course', 'syllabus', 'teacher', 'lecture'],
    hostel: ['hostel', 'roommate', 'mess', 'warden', 'dormitory'],
    canteen: ['food', 'canteen', 'mess', 'hygiene', 'quality', 'price'],
    safety: ['safety', 'security', 'cctv', 'guard', 'emergency', 'fire'],
    administration: ['office', 'admin', 'fee', 'document', 'certificate', 'approval'],
  };

  Object.keys(categoryKeywords).forEach((category) => {
    if (categoryKeywords[category].some((keyword) => text.includes(keyword))) tags.push(category);
  });

  if (HIGH_PRIORITY_KEYWORDS.some((k) => text.includes(k))) tags.push('urgent');

  return [...new Set(tags)];
};



