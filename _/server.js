/*
 * server.js — Backend 
 * NOTE: Uses in-memory storage so data resets on every restart.
 * Setup:
 *   1. Run:  node server.js
 *   2. Create _/apps/mobile/.env.local with:
 *        EXPO_PUBLIC_BASE_URL=http://localhost:3001
 *        EXPO_PUBLIC_HOST=localhost:3001
 *        EXPO_PUBLIC_PROJECT_GROUP_ID=demo
 *        GEMINI_API_KEY=your_google_gemini_api_key_here  (optional, for AI-generated surveys)
 *   3. Restart Expo:  npx expo start --clear
 */

const http = require("http");
const https = require("https");

const PORT = 3001;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";

// In-memory database

let nextId = 100;
function makeId() {
  return String(nextId++);
}

const db = {
  generationGeo: { location: "United States" },
  demographics: {
    ageRange: "",
    gender: "",
    city: "",
    state: "",
    country: "",
    occupation: "",
    politicalAffiliation: "",
    interests: "",
    preferredTopics: JSON.stringify(["politics", "tech", "sports"]),
  },
  responses: {},
  presence: {},
  surveys: [
    {
      id: "1",
      title: "Should the US implement ranked-choice voting?",
      description:
        "A look at whether ranked-choice voting would improve democratic outcomes in federal elections.",
      status: "approved",
      createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
      expiresAt: new Date(Date.now() + 86400000 * 4).toISOString(),
      questions: [
        {
          id: "q1",
          text: "Are you aware of the current debate around ranked-choice voting in the US?",
          options: ["Yes", "No"],
          questionType: "awareness",
          spicyScore: 2,
        },
        {
          id: "q2",
          text: "Should the United States adopt ranked-choice voting for federal elections?",
          options: ["Yes, strongly support", "Leaning yes", "Leaning no", "No, strongly oppose"],
          questionType: "multiple_choice",
          spicyScore: 3,
        },
        {
          id: "q3",
          text: "Do you think ranked-choice voting would reduce political polarization?",
          options: ["Yes", "No", "Not sure"],
          questionType: "multiple_choice",
          spicyScore: 2,
        },
      ],
      sourceLinks: [
        { title: "FairVote: Ranked Choice Voting", link: "https://www.fairvote.org/rcv" },
        { title: "Brookings: The case for ranked-choice voting", link: "https://www.brookings.edu" },
      ],
      targetDemographics: {
        ageRanges: ["18-34", "35-54"],
        political: ["Liberal", "Moderate", "Conservative"],
        interests: ["Politics", "Civic engagement"],
        regions: [],
        occupation: "",
      },
    },
    {
      id: "2",
      title: "Is artificial intelligence a net positive for the job market?",
      description:
        "Exploring public opinion on whether AI creates more opportunities than it eliminates.",
      status: "approved",
      createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
      expiresAt: new Date(Date.now() + 86400000 * 6).toISOString(),
      questions: [
        {
          id: "q1",
          text: "Have you heard about recent layoffs linked to AI automation?",
          options: ["Yes", "No"],
          questionType: "awareness",
          spicyScore: 3,
        },
        {
          id: "q2",
          text: "Overall, do you think AI will create more jobs than it eliminates?",
          options: ["Definitely yes", "Probably yes", "Probably no", "Definitely no"],
          questionType: "multiple_choice",
          spicyScore: 3,
        },
        {
          id: "q3",
          text: "Should governments impose restrictions on how quickly companies can replace workers with AI?",
          options: ["Yes", "No", "Only in certain industries"],
          questionType: "multiple_choice",
          spicyScore: 4,
        },
        {
          id: "q4",
          text: "Are you personally worried about AI affecting your own career?",
          options: ["Very worried", "Somewhat worried", "Not worried"],
          questionType: "multiple_choice",
          spicyScore: 2,
        },
      ],
      sourceLinks: [
        { title: "McKinsey: The future of work after COVID-19", link: "https://www.mckinsey.com" },
        { title: "MIT Technology Review: AI and jobs", link: "https://www.technologyreview.com" },
      ],
      targetDemographics: {
        ageRanges: ["18-34", "35-54"],
        political: [],
        interests: ["Technology", "Economics"],
        regions: [],
        occupation: "Tech worker",
      },
    },
    {
      id: "3",
      title: "Should social media platforms be held liable for misinformation?",
      description:
        "Should Section 230 protections be reformed to make platforms accountable for harmful content?",
      status: "pending",
      createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
      expiresAt: new Date(Date.now() + 86400000 * 7).toISOString(),
      questions: [
        {
          id: "q1",
          text: "Are you familiar with Section 230 of the Communications Decency Act?",
          options: ["Yes", "No"],
          questionType: "awareness",
          spicyScore: 2,
        },
        {
          id: "q2",
          text: "Should social media companies be legally liable for misinformation spread on their platforms?",
          options: ["Yes, fully liable", "Yes, partially liable", "No, not liable"],
          questionType: "multiple_choice",
          spicyScore: 4,
        },
        {
          id: "q3",
          text: "Do you trust social media platforms to moderate content fairly?",
          options: ["Yes", "No", "Somewhat"],
          questionType: "multiple_choice",
          spicyScore: 3,
        },
        {
          id: "q4",
          text: "Would you support a government agency overseeing social media content moderation?",
          options: ["Yes", "No", "Only with strict oversight"],
          questionType: "multiple_choice",
          spicyScore: 5,
        },
      ],
      sourceLinks: [
        { title: "EFF: Section 230 explainer", link: "https://www.eff.org" },
        { title: "NYT: The debate over tech liability", link: "https://www.nytimes.com" },
      ],
      targetDemographics: {
        ageRanges: ["18-34", "35-54", "55+"],
        political: ["Liberal", "Moderate", "Conservative"],
        interests: ["Technology", "Politics", "Media"],
        regions: [],
        occupation: "",
      },
    },
    {
      id: "4",
      title: "Should college athletes be paid salaries by their universities?",
      description:
        "Following recent NIL changes, should universities go further and pay athletes directly?",
      status: "pending",
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      expiresAt: new Date(Date.now() + 86400000 * 7).toISOString(),
      questions: [
        {
          id: "q1",
          text: "Are you aware of the recent NIL (Name, Image, Likeness) policy changes in college sports?",
          options: ["Yes", "No"],
          questionType: "awareness",
          spicyScore: 2,
        },
        {
          id: "q2",
          text: "Should universities directly pay salaries to college athletes?",
          options: ["Yes, all athletes", "Yes, only revenue sport athletes", "No"],
          questionType: "multiple_choice",
          spicyScore: 3,
        },
        {
          id: "q3",
          text: "Do you think paying college athletes would harm smaller school sports programs?",
          options: ["Yes", "No", "Not sure"],
          questionType: "multiple_choice",
          spicyScore: 2,
        },
      ],
      sourceLinks: [
        { title: "ESPN: NIL explained", link: "https://www.espn.com" },
        { title: "SI: The case for paying college athletes", link: "https://www.si.com" },
      ],
      targetDemographics: {
        ageRanges: ["18-34"],
        political: [],
        interests: ["Sports", "Education"],
        regions: [],
        occupation: "Student",
      },
    },
  ],
};

// Gemini AI integration

function callGemini(prompt) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.8,
        maxOutputTokens: 2500,
      },
    });

    const options = {
      hostname: "generativelanguage.googleapis.com",
      path: `/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Content-Length": Buffer.byteLength(body),
      },
    };

    const req = https.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        if (res.statusCode !== 200) {
          return reject(new Error(`Gemini returned HTTP ${res.statusCode}: ${data.slice(0, 300)}`));
        }
        if (!data || !data.trim()) {
          return reject(new Error("Gemini returned an empty response body"));
        }
        try {
          const parsed = JSON.parse(data);
          const text = parsed?.candidates?.[0]?.content?.parts?.[0]?.text || "";
          if (!text) {
            console.error("  [AI] Gemini raw response:", JSON.stringify(parsed).slice(0, 400));
            return reject(new Error("Gemini response had no text content"));
          }
          resolve(text);
        } catch (e) {
          console.error("  [AI] Raw data that failed to parse:", data.slice(0, 400));
          reject(new Error("Failed to parse Gemini response: " + e.message));
        }
      });
    });

    req.on("error", reject);
    req.setTimeout(25000, () => {
      req.destroy(new Error("Gemini request timed out after 25s"));
    });
    req.write(body);
    req.end();
  });
}

function buildSurveyPrompt(topic, description, category) { // JSON format
  return `You are generating a public opinion poll for a mobile app called Pop Up. The poll should be about the following real-world topic.

Topic: ${topic}
${description ? `Context: ${description}` : ""}
${category ? `Category: ${category}` : ""}

Return ONLY a valid JSON object with no markdown, no code fences, no explanation — just raw JSON.

The JSON must follow this exact structure: 
{
  "survey": {
    "title": "A clear, neutral poll title (max 12 words)",
    "description": "One sentence describing what this poll measures",
    "questions": [
      {
        "text": "Question text here",
        "options": ["Option A", "Option B", "Option C"],
        "questionType": "awareness",
        "spicyScore": 2,
        "sourceIndexes": [1]
      }
    ],
    "targetDemographics": {
      "ageRanges": ["18-34"],
      "political": ["Liberal", "Moderate", "Conservative"],
      "interests": ["Politics"],
      "regions": [],
      "occupation": ""
    }
  },
  "sources": [
    {
      "title": "Source article title",
      "link": "https://example.com",
      "snippet": "Brief quote or summary from the source",
      "mainSubject": "What this source covers"
    }
  ],
  "article": {
    "title": "Main article title",
    "sourceName": "Publication name",
    "publicationDate": "June 2026",
    "link": "https://example.com"
  },
  "aiHints": { "mainSubject": "${topic}" },
  "debug": { "mode": "gemini" }
}

Rules:
- Include exactly 4 questions total
- The FIRST question must always have questionType "awareness" with 2 options: ["Yes", "No"]
- The remaining 3 questions must have questionType "multiple_choice" with 3-4 options each
- spicyScore is an integer 1-5 (1 = mild, 5 = very controversial)
- Questions must be neutral and unbiased — no leading language
- Options must represent a realistic range of opinions
- Include 2-3 sources (can be plausible placeholder URLs if unsure of exact links)
- targetDemographics.ageRanges must only contain values from: ["18-34", "35-54", "55+"]
- targetDemographics.political must only contain values from: ["Liberal", "Moderate", "Conservative"]`;
}

async function generateSurveyWithAI(topic, description, category, mode) {
  if (!GEMINI_API_KEY) {
    throw new Error("No GEMINI_API_KEY set on the server. Add it to your environment and restart.");
  }

  console.log(`  [AI] Calling Gemini for topic: "${topic}"`);

  const prompt = buildSurveyPrompt(topic, description, category);
  const rawText = await callGemini(prompt);

  const cleaned = rawText
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();

  const parsed = JSON.parse(cleaned);

  if (!parsed?.survey?.title || !Array.isArray(parsed?.survey?.questions)) {
    throw new Error("Gemini returned an unexpected response format. Try again.");
  }

  console.log(`  [AI] Generated: "${parsed.survey.title}"`);
  parsed.debug = { mode: mode || "gemini" };
  return parsed;
}

// Mock data

// Doesn't make the most sense right now because I am using a limited version of Gemini. 

const MOCK_TRENDS = [
  "TikTok ban", "Federal minimum wage", "Gaza ceasefire", "Tesla earnings",
  "Supreme Court ruling", "NATO summit", "OpenAI GPT-5", "Universal basic income",
  "Immigration reform", "Electric vehicle subsidies", "Abortion rights",
  "Crypto regulation", "Housing affordability", "Universal healthcare",
  "Space exploration funding",
];

const MOCK_CURRENT_EVENTS = [
  { id: "evt-1", title: "NATO Summit in The Hague", description: "Leaders from 32 member nations gather to discuss Ukraine support and defense spending commitments.", category: "politics", date: "June 2026", isLive: true, sourceUrl: "https://www.nato.int" },
  { id: "evt-2", title: "OpenAI releases GPT-5", description: "OpenAI's latest model claims a major leap in reasoning ability, sparking new AI regulation debates.", category: "tech", date: "June 2026", isLive: false, sourceUrl: "https://www.openai.com" },
  { id: "evt-3", title: "NBA Finals Game 7", description: "The Boston Celtics face the Oklahoma City Thunder in a deciding Game 7.", category: "sports", date: "June 12, 2026", isLive: false, sourceUrl: "https://www.nba.com" },
  { id: "evt-4", title: "Fed raises interest rates again", description: "The Federal Reserve increases rates by 25 basis points amid persistent inflation concerns.", category: "business", date: "June 2026", isLive: false, sourceUrl: "https://www.federalreserve.gov" },
  { id: "evt-5", title: "Gaza ceasefire negotiations in Cairo", description: "US-brokered talks attempt to reach a lasting ceasefire between Israel and Hamas.", category: "world", date: "June 2026", isLive: true, sourceUrl: "https://www.reuters.com" },
  { id: "evt-6", title: "Apple WWDC 2026", description: "Apple unveils iOS 20, new AI features, and a redesigned Mac lineup at its annual developer conference.", category: "tech", date: "June 9, 2026", isLive: false, sourceUrl: "https://www.apple.com" },
  { id: "evt-7", title: "Cannes Film Festival", description: "The world's most prestigious film festival awards its Palme d'Or amid controversy over streaming eligibility.", category: "entertainment", date: "June 2026", isLive: false, sourceUrl: "https://www.festival-cannes.com" },
  { id: "evt-8", title: "WHO declares new health emergency", description: "The World Health Organization issues a warning over a new respiratory virus spreading in Southeast Asia.", category: "science", date: "June 2026", isLive: true, sourceUrl: "https://www.who.int" },
  { id: "evt-9", title: "Elon Musk testifies before Senate", description: "Musk faces questions from senators about X's content moderation policies and his role in government.", category: "politics", date: "June 2026", isLive: false, sourceUrl: "https://www.congress.gov" },
  { id: "evt-10", title: "FIFA World Cup 2026 group stage", description: "The expanded 48-team World Cup enters its group stage across US, Canada, and Mexico venues.", category: "sports", date: "June 2026", isLive: true, sourceUrl: "https://www.fifa.com" },
  { id: "evt-11", title: "SpaceX Starship lunar mission", description: "SpaceX launches Starship on its first crewed lunar flyby mission under NASA's Artemis program.", category: "science", date: "June 2026", isLive: false, sourceUrl: "https://www.spacex.com" },
  { id: "evt-12", title: "US immigration bill vote in Senate", description: "A bipartisan immigration reform bill reaches the Senate floor after months of negotiation.", category: "politics", date: "June 2026", isLive: false, sourceUrl: "https://www.congress.gov" },
];

// Helper functions

function getSurveyById(id) {
  return db.surveys.find((s) => s.id === id) || null;
}

function parseBody(req) {
  return new Promise((resolve) => {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      try { resolve(body ? JSON.parse(body) : {}); }
      catch { resolve({}); }
    });
  });
}

function send(res, status, data) {
  const json = JSON.stringify(data);
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PATCH, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, x-session-id, x-createxyz-project-group-id, host, x-forwarded-host, x-createxyz-host",
  });
  res.end(json);
}

function sendCors(res) {
  res.writeHead(204, {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PATCH, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, x-session-id, x-createxyz-project-group-id, host, x-forwarded-host, x-createxyz-host",
  });
  res.end();
}

// Route handlers

async function handleRequest(req, res) {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const path = url.pathname;
  const method = req.method.toUpperCase();

  if (method === "OPTIONS") return sendCors(res);

  console.log(`[${method}] ${path}`);

  //  GET /api/surveys?status=live 
  if (method === "GET" && path === "/api/surveys" && url.searchParams.get("status") === "live") {
    return send(res, 200, db.surveys.filter((s) => s.status === "approved"));
  }

  //  GET /api/surveys/my-surveys 
  if (method === "GET" && path === "/api/surveys/my-surveys") {
    return send(res, 200, []);
  }

  //  GET /api/surveys/local 
  if (method === "GET" && path === "/api/surveys/local") {
    return send(res, 200, []);
  }

  //  GET /api/surveys/top 
  if (method === "GET" && path === "/api/surveys/top") {
    const limit = parseInt(url.searchParams.get("limit") || "10", 10);
    return send(res, 200, db.surveys.filter((s) => s.status === "approved").slice(0, limit));
  }

  //  GET /api/admin/surveys 
  if (method === "GET" && path === "/api/admin/surveys") {
    const status = url.searchParams.get("status");
    if (status === "pending") return send(res, 200, db.surveys.filter((s) => s.status === "pending"));
    return send(res, 200, db.surveys);
  }

  //  PATCH /api/admin/surveys/:id 
  if (method === "PATCH" && path.startsWith("/api/admin/surveys/")) {
    const id = path.split("/").pop();
    const body = await parseBody(req);
    const survey = getSurveyById(id);
    if (!survey) return send(res, 404, { error: "Survey not found" });
    if (body?.action === "approve") {
      survey.status = "approved";
    } else if (body?.action === "reject") {
      survey.status = "rejected";
      if (body?.reason) survey.rejectionReason = body.reason;
    } else {
      return send(res, 400, { error: "action must be approve or reject" });
    }
    console.log(`  Survey "${survey.title}" → ${survey.status}`);
    return send(res, 200, survey);
  }

  //  GET /api/admin/generation-geo 
  if (method === "GET" && path === "/api/admin/generation-geo") {
    return send(res, 200, { geo: db.generationGeo });
  }

  //  POST /api/admin/generation-geo 
  if (method === "POST" && path === "/api/admin/generation-geo") {
    const body = await parseBody(req);
    if (typeof body?.location === "string") db.generationGeo.location = body.location;
    return send(res, 200, { geo: db.generationGeo });
  }

  //  GET /api/admin/political-question-bank/dispatch-settings 
  // Must come before the generic /political-question-bank handler
  if (method === "GET" && path === "/api/admin/political-question-bank/dispatch-settings") {
    return send(res, 200, { settings: { enabled: false, intervalHours: 24, lastDispatchedAt: null } });
  }

  //  GET /api/admin/political-question-bank/scheduled 
  if (method === "GET" && path === "/api/admin/political-question-bank/scheduled") {
    return send(res, 200, { scheduled: [] });
  }

  //  GET /api/admin/political-question-bank 
  if (method === "GET" && path === "/api/admin/political-question-bank") {
    const topic = url.searchParams.get("topic") || "politics";
    return send(res, 200, { questions: [], topic });
  }

  //  POST /api/surveys/political-bank-dispatch 
  if (method === "POST" && path === "/api/surveys/political-bank-dispatch") {
    return send(res, 200, { ok: true, dispatched: 0, message: "No questions dispatched (mock)" });
  }

  //  GET /api/surveys/:id/presence 
  if (method === "GET" && path.match(/^\/api\/surveys\/[^/]+\/presence$/)) {
    const surveyId = path.split("/")[3];
    const viewers = db.presence[surveyId] || { survey: 1, results: 0 };
    return send(res, 200, { currentViewers: viewers });
  }

  //  POST /api/surveys/:id/presence 
  if (method === "POST" && path.match(/^\/api\/surveys\/[^/]+\/presence$/)) {
    const surveyId = path.split("/")[3];
    const body = await parseBody(req);
    const page = body?.page === "results" ? "results" : "survey";
    if (!db.presence[surveyId]) db.presence[surveyId] = { survey: 0, results: 0 };
    db.presence[surveyId][page] = Math.max(1, Math.floor(Math.random() * 8) + 1);
    return send(res, 200, { ok: true });
  }

  //  POST /api/surveys/:id/responses 
  if (method === "POST" && path.match(/^\/api\/surveys\/[^/]+\/responses$/)) {
    const surveyId = path.split("/")[3];
    const body = await parseBody(req);
    if (!db.responses[surveyId]) db.responses[surveyId] = [];
    db.responses[surveyId].push({
      submittedAt: new Date().toISOString(),
      responses: Array.isArray(body?.responses) ? body.responses : [],
    });
    console.log(`  Survey ${surveyId} got a new response (total: ${db.responses[surveyId].length})`);
    return send(res, 200, { ok: true, message: "Response recorded" });
  }

  //  GET /api/surveys/:id/results 
  if (method === "GET" && path.match(/^\/api\/surveys\/[^/]+\/results$/)) {
    const surveyId = path.split("/")[3];
    const survey = getSurveyById(surveyId);
    if (!survey) return send(res, 404, { error: "Survey not found" });
    const allResponses = db.responses[surveyId] || [];
    const questionResults = (survey.questions || []).map((q) => {
      const tallies = {};
      (q.options || []).forEach((opt) => { tallies[opt] = 0; });
      allResponses.forEach((r) => {
        const match = (r.responses || []).find((resp) => String(resp.questionId) === String(q.id));
        if (match && match.answer && tallies[match.answer] !== undefined) tallies[match.answer]++;
      });
      const totalVotes = Object.values(tallies).reduce((a, b) => a + b, 0);
      return {
        questionId: q.id, questionText: q.text, questionType: q.questionType,
        spicyScore: q.spicyScore, totalVotes,
        options: (q.options || []).map((opt) => ({
          label: opt, count: tallies[opt] || 0,
          percentage: totalVotes > 0 ? Math.round((tallies[opt] / totalVotes) * 100) : 0,
        })),
      };
    });
    return send(res, 200, {
      survey: {
        ...survey, totalResponses: allResponses.length,
        resultViewCount: allResponses.length + 3,
        lastVoteAt: allResponses.length > 0 ? allResponses[allResponses.length - 1].submittedAt : survey.createdAt,
        currentSurveyViewers: db.presence[surveyId]?.survey || 1,
      },
      questions: questionResults,
      totalRespondents: allResponses.length,
    });
  }

  //  GET /api/surveys/:id  
  if (method === "GET" && path.match(/^\/api\/surveys\/[^/]+$/)) {
    const id = path.split("/")[3];
    const survey = getSurveyById(id);
    if (!survey) return send(res, 404, { error: "Survey not found" });
    return send(res, 200, survey);
  }

  //  POST /api/surveys/create 
  if (method === "POST" && path === "/api/surveys/create") {
    const body = await parseBody(req);
    if (!body?.title || !body?.description) {
      return send(res, 400, { error: "title and description are required" });
    }
    const newSurvey = {
      id: makeId(),
      title: body.title,
      description: body.description,
      status: "pending",
      createdAt: new Date().toISOString(),
      expiresAt: body.expiresAt || new Date(Date.now() + 86400000 * 7).toISOString(),
      questions: Array.isArray(body.questions) ? body.questions.map((q) => ({
        id: `q${makeId()}`, text: q.text || "",
        options: Array.isArray(q.options) ? q.options : [],
        questionType: q.questionType || "multiple_choice",
        spicyScore: q.spicyScore || null,
      })) : [],
      sourceLinks: Array.isArray(body.sourceLinks) ? body.sourceLinks : [],
      targetDemographics: body.targetDemographics || {},
    };
    db.surveys.push(newSurvey);
    console.log(`  Created survey: "${newSurvey.title}" (id: ${newSurvey.id})`);
    return send(res, 200, newSurvey);
  }

  //  GET /api/surveys/google-trending-now 
  if (method === "GET" && path === "/api/surveys/google-trending-now") {
    return send(res, 200, {
      trends: MOCK_TRENDS,
      sourceUrl: "https://trends.google.com/trending?geo=US",
      usedFallback: false,
      warning: "",
      debug: { source: "mock", count: MOCK_TRENDS.length },
    });
  }

  //  GET /api/surveys/current-events 
  if (method === "GET" && path === "/api/surveys/current-events") {
    return send(res, 200, { events: MOCK_CURRENT_EVENTS, fetchedAt: new Date().toISOString() });
  }

  //  POST /api/surveys/generate-from-trends 
  if (method === "POST" && path === "/api/surveys/generate-from-trends") {
    const body = await parseBody(req);
    const topic = typeof body?.topic === "string" && body.topic.trim()
      ? body.topic.trim()
      : MOCK_TRENDS[Math.floor(Math.random() * MOCK_TRENDS.length)];
    const result = await generateSurveyWithAI(topic, "", "politics", "trends");
    return send(res, 200, result);
  }

  //  POST /api/surveys/generate-from-x-trend 
  if (method === "POST" && path === "/api/surveys/generate-from-x-trend") {
    const body = await parseBody(req);
    const topic = typeof body?.trend === "string" && body.trend.trim()
      ? body.trend.trim()
      : MOCK_TRENDS[Math.floor(Math.random() * MOCK_TRENDS.length)];
    const result = await generateSurveyWithAI(topic, "", "", "x_trend");
    return send(res, 200, result);
  }

  //  POST /api/surveys/generate-from-event 
  if (method === "POST" && path === "/api/surveys/generate-from-event") {
    const body = await parseBody(req);
    const event = body?.event || {};
    const topic = typeof event.title === "string" && event.title.trim()
      ? event.title.trim()
      : "Current events";
    const description = typeof event.description === "string" ? event.description : "";
    const category = typeof event.category === "string" ? event.category : "";
    const result = await generateSurveyWithAI(topic, description, category, "current_event");
    return send(res, 200, result);
  }

  //  GET /api/demographics 
  if (method === "GET" && path === "/api/demographics") {
    return send(res, 200, db.demographics);
  }

  //  POST /api/demographics 
  if (method === "POST" && path === "/api/demographics") {
    const body = await parseBody(req);
    Object.assign(db.demographics, body);
    return send(res, 200, db.demographics);
  }

  //  404 fallback 
  console.log(`  !! No handler for [${method}] ${path}`);
  return send(res, 404, { error: `No handler for ${method} ${path}` });
}

// Start

const server = http.createServer((req, res) => {
  handleRequest(req, res).catch((err) => {
    console.error("Unhandled error:", err);
    send(res, 500, { error: "Internal server error" });
  });
});

server.listen(PORT, () => {
  const aiStatus = GEMINI_API_KEY
    ? `Gemini AI enabled (key: ${GEMINI_API_KEY.slice(0, 8)}...)`
    : "No GEMINI_API_KEY";

  console.log(`\n Server running at http://localhost:${PORT}`);
  console.log(` ${aiStatus}\n`);
});