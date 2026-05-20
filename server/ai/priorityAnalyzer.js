/**
 * AI-BASED COMPLAINT PRIORITY DETECTION
 * 
 * This module uses sentiment analysis to automatically assign priority levels
 * to complaints based on the emotional tone of the complaint text.
 * 
 * Priority Assignment Rules:
 * - Negative sentiment (score < 0) → High priority
 * - Neutral sentiment (score = 0) → Medium priority  
 * - Positive sentiment (score > 0) → Low priority
 * 
 * This feature extends existing functionality without modifying core logic.
 */

const Sentiment = require('sentiment');
const sentiment = new Sentiment();

/**
 * Analyzes complaint text using AI sentiment analysis and returns priority level
 * 
 * @param {string} complaintText - The complaint description to analyze
 * @returns {string} Priority level: 'high', 'medium', or 'low'
 */
function analyzeComplaintPriority(complaintText) {
  try {
    // Run sentiment analysis on the complaint text
    const result = sentiment.analyze(complaintText);
    
    // Extract sentiment score
    // Positive score = positive sentiment
    // Negative score = negative sentiment
    // Zero = neutral sentiment
    const sentimentScore = result.score;
    
    // Log AI analysis for debugging (can be removed in production)
    console.log('🤖 AI Priority Analysis:');
    console.log(`   Text: "${complaintText.substring(0, 50)}..."`);
    console.log(`   Sentiment Score: ${sentimentScore}`);
    console.log(`   Comparative: ${result.comparative}`);
    
    // Determine priority based on sentiment score
    let aiPriority;
    
    if (sentimentScore < 0) {
      // Negative sentiment indicates dissatisfaction/problems → High priority
      aiPriority = 'high';
    } else if (sentimentScore === 0) {
      // Neutral sentiment → Medium priority
      aiPriority = 'medium';
    } else {
      // Positive sentiment (rare for complaints) → Low priority
      aiPriority = 'low';
    }
    
    console.log(`   AI Detected Priority: ${aiPriority.toUpperCase()}`);
    
    return aiPriority;
    
  } catch (error) {
    // If AI analysis fails, return default priority to avoid breaking the system
    console.error('⚠️ AI Priority Analysis Error:', error.message);
    console.log('   Falling back to default priority: medium');
    return 'medium';
  }
}

/**
 * Enhanced priority calculator that combines AI sentiment analysis with existing logic
 * 
 * @param {string} title - Complaint title
 * @param {string} description - Complaint description
 * @returns {object} Analysis result with AI priority and sentiment details
 */
function getAIEnhancedPriority(title, description) {
  // Combine title and description for comprehensive analysis
  const fullComplaintText = `${title}. ${description}`;
  
  // Run AI sentiment analysis
  const result = sentiment.analyze(fullComplaintText);
  
  // Determine priority based on sentiment
  let aiPriority;
  if (result.score < 0) {
    aiPriority = 'high';
  } else if (result.score === 0) {
    aiPriority = 'medium';
  } else {
    aiPriority = 'low';
  }
  
  // Return detailed analysis
  return {
    priority: aiPriority,
    sentimentScore: result.score,
    sentimentComparative: result.comparative,
    positiveWords: result.positive,
    negativeWords: result.negative,
    analysisTimestamp: new Date().toISOString()
  };
}

module.exports = {
  analyzeComplaintPriority,
  getAIEnhancedPriority
};
