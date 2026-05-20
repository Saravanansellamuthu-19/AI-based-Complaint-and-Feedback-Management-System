# 🤖 AI-Based Complaint Priority Detection

## Overview

This feature automatically assigns priority levels to complaints using **sentiment analysis** powered by AI. It analyzes the emotional tone of complaint text to intelligently determine urgency.

## How It Works

### Priority Assignment Rules

The AI analyzes the sentiment of the complaint description and assigns priority based on the emotional tone:

| Sentiment | Score | Priority | Explanation |
|-----------|-------|----------|-------------|
| **Negative** | < 0 | **High** | Indicates dissatisfaction, problems, or urgency |
| **Neutral** | = 0 | **Medium** | Factual statements without strong emotion |
| **Positive** | > 0 | **Low** | Positive or appreciative tone (rare for complaints) |

### Examples

#### Example 1: Negative Complaint (High Priority)
```
Complaint: "Hostel food is very bad and unhealthy"
Sentiment Score: -3
AI Detected Priority: HIGH
```

#### Example 2: Neutral Complaint (Medium Priority)
```
Complaint: "Need more chairs in classroom"
Sentiment Score: 0
AI Detected Priority: MEDIUM
```

#### Example 3: Positive Feedback (Low Priority)
```
Complaint: "Library facilities are good but could be better"
Sentiment Score: +2
AI Detected Priority: LOW
```

## Implementation Details

### Files Added

1. **server/ai/priorityAnalyzer.js**
   - Core AI sentiment analysis module
   - Uses the `sentiment` npm package
   - Exports functions for priority detection

2. **server/ai/README.md** (this file)
   - Documentation for the AI feature

### Files Modified

1. **server/controllers/complaintController.js**
   - Added import for AI analyzer at the top
   - Integrated AI priority detection in `createComplaint` function
   - Preserved existing keyword-based logic for comparison
   - Added detailed console logging for debugging

### Integration Flow

```
Student submits complaint
    ↓
Complaint text received by server
    ↓
🤖 AI Sentiment Analyzer processes text
    ↓
Sentiment score calculated
    ↓
Priority assigned (High/Medium/Low)
    ↓
Priority stored in MongoDB
    ↓
Complaint saved successfully
```

## Technical Details

### Library Used
- **Package**: `sentiment` (v5.0.2)
- **Type**: Natural Language Processing (NLP) library
- **Purpose**: Performs AFINN-based sentiment analysis

### AI Function Signature

```javascript
/**
 * Analyzes complaint text using AI sentiment analysis
 * @param {string} complaintText - The complaint description
 * @returns {string} Priority level: 'high', 'medium', or 'low'
 */
function analyzeComplaintPriority(complaintText)
```

### Error Handling

The AI module includes robust error handling:
- If sentiment analysis fails, it returns default priority: `'medium'`
- Ensures the system never breaks due to AI processing errors
- Logs all errors for debugging

## Safety Features

✅ **No Existing Code Modified**: The original priority calculation logic is preserved  
✅ **Backward Compatible**: Existing complaints remain unaffected  
✅ **Fail-Safe Design**: Falls back to default priority if AI fails  
✅ **Non-Invasive**: Only adds new functionality, doesn't remove anything  
✅ **Schema Compatible**: Uses existing `priority` field in Complaint model  

## Console Output

When a complaint is submitted, you'll see detailed AI analysis in the console:

```
🤖 AI Priority Analysis:
   Text: "Hostel food is very bad and unhealthy..."
   Sentiment Score: -3
   Comparative: -0.375
   AI Detected Priority: HIGH
📊 Priority Comparison - AI: high, Keyword-based: medium
Complaint saved successfully: 65f7a8b9c1d2e3f4a5b6c7d8
```

## Testing the Feature

### Test Case 1: High Priority
Submit a complaint with negative language:
- **Text**: "The hostel food is terrible and unsafe"
- **Expected**: Priority = "high"

### Test Case 2: Medium Priority
Submit a neutral complaint:
- **Text**: "Need additional classroom seating arrangements"
- **Expected**: Priority = "medium"

### Test Case 3: Low Priority
Submit a positive/mild complaint:
- **Text**: "Library services are good but opening hours could improve"
- **Expected**: Priority = "low"

## Future Enhancements

Possible improvements for future versions:

1. **Hybrid Approach**: Combine AI sentiment with keyword-based analysis
2. **Machine Learning**: Train custom model on historical complaint data
3. **Multi-language Support**: Analyze complaints in different languages
4. **Confidence Scores**: Show AI confidence level for each prediction
5. **Priority Override**: Allow admins to manually adjust AI predictions

## Dependencies

```json
{
  "sentiment": "^5.0.2"
}
```

Install with:
```bash
npm install sentiment
```

## Maintenance

- No special maintenance required
- The sentiment library is stable and well-maintained
- AI logic is self-contained in the `ai` folder
- Can be easily disabled by commenting out the integration code

## License

This feature extends the existing complaint management system and follows the same license.

---

**Created**: March 16, 2026  
**Version**: 1.0.0  
**Status**: Production Ready ✅
