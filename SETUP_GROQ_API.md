# 🚀 Setup Groq/Llama API Key for BuildAtlas Copilot

## What is This?

BuildAtlas now has an **AI Construction Intelligence Assistant** powered by **Llama-3.3-70B** (state-of-the-art open LLM) via **Groq's API**.

The Copilot will provide expert guidance on:
- 💰 Cost optimization strategies
- 📅 Schedule optimization
- ⚠️ Risk assessment & mitigation
- 🏗️ Material selection & specifications  
- 🌊 Disaster resilience & safety
- 📊 Construction management best practices

---

## Step-by-Step Setup

### 1️⃣ Create a Free Groq Account

1. Visit **https://console.groq.com**
2. Sign up with email (free account)
3. Verify your email

<img src="https://www.groq.com/assets/groq-logo-color.png" height="30" />

### 2️⃣ Generate API Key

1. After login, go to **API Keys** section
2. Click **"Create API Key"**
3. Name it: `BuildAtlas`
4. Copy the API Key (starts with `gsk_`)

### 3️⃣ Add to BuildAtlas

**Option A: Quick Setup (Recommended)**
```bash
# Edit frontend/.env file:
VITE_GROQ_API_KEY=gsk_YOUR_API_KEY_HERE
```

**Option B: Local Override**
```bash
# Create or edit frontend/.env.local (takes precedence over .env)
VITE_GROQ_API_KEY=gsk_YOUR_API_KEY_HERE
```

### 4️⃣ Restart Dev Server

```bash
# Kill current dev server (Ctrl+C)
# Then restart:
cd frontend
npm run dev
```

You'll see:
```
[vite] .env changed, restarting server...
[vite] server restarted.
```

### 5️⃣ Test the Copilot

1. Navigate to **http://localhost:5175/app**
2. Click **"AI Copilot"** module (left sidebar)
3. Ask a question:
   - "What's the best way to optimize labor costs for a 2500 m² commercial project?"
   - "How should I handle seismic design for Zone IV?"
   - "What's the cost breakdown for RCC vs Steel?"

---

## 🎯 What Happens When You Chat

1. **You ask a question** → "How do I reduce construction costs?"
2. **Your project parameters are sent** → Building type, area, budget, seismic zone, soil type, worker count, equipment level, etc.
3. **Llama processes with construction expertise** → Analyzes context + best practices
4. **Expert response delivered** → Specific recommendations with IS codes, cost percentages, ranges

### Example Conversation

**You:** "What's the cost breakdown for my 2500 m² commercial project?"

**Copilot:** 
```
Based on your project parameters:
- Building Type: Commercial
- Area: 2500 m²
- Budget: ₹50 Crores
- Seismic Zone: III

Recommended cost allocation:
• Materials: 40-45% (₹2.0-2.25 Cr) - RCC more economical for Zone III
• Labor: 35-40% (₹1.75-2.0 Cr) - 250-500 workers × 45-50 months
• Equipment: 10-15% (₹0.5-0.75 Cr) - Standard level machinery
• Contingency: 8-10% (₹0.4-0.5 Cr) - Risk buffer

Optimization strategies:
1. Pre-fabricate RCC elements → 12% cost reduction
2. Parallel phases for labor allocation → 10% schedule compression  
3. Material procurement agreements → 5-8% commodity savings
```

---

## 📊 API Quotas (Free Tier)

| Limit | Value |
|-------|-------|
| Requests per minute | 30 |
| Tokens per minute | 8,000 |
| Response latency | <2 seconds |
| Cost | **Free** ✅ |

---

## ❌ Troubleshooting

### Issue: "API key not configured"
**Solution:** 
- Restart dev server: `npm run dev`
- Clear browser cache: `Ctrl+Shift+Delete`
- Check `.env` file has `VITE_GROQ_API_KEY=gsk_xxx`

### Issue: "Rate limit exceeded"
**Solution:**
- You've hit 30 requests/minute limit
- Wait 1 minute and try again
- Upgrade to paid plan for more (https://console.groq.com/billing/overview)

### Issue: "Invalid API key"
**Solution:**
- Re-copy key from https://console.groq.com/keys
- Key should start with `gsk_`
- No spaces or quotes around the key

### Issue: "Connection timeout"
**Solution:**
- Check internet connection
- Groq service status: https://status.groq.com
- Try accessing API directly: `curl https://api.groq.com/`

---

## 🔐 Security Best Practices

✅ **DO:**
- Use `.env` (committed, shared defaults)
- Use `.env.local` (personal, never committed)
- Keep API key private

❌ **DON'T:**
- Commit `.env.local` or real keys to git
- Share your `gsk_xxx` key publicly
- Expose key in browser console (it's handled server-side)

---

## 🎓 Example Questions for Copilot

**Cost Management:**
- "How to optimize labor allocation for 500 workers?"
- "What's the cost difference between RCC and Steel for seismic Zone V?"
- "How much should I budget for contingency in monsoon regions?"

**Scheduling:**
- "How long should foundation work take for 10-floor building?"
- "What's the critical path for a commercial project?"
- "How does monsoon weather impact construction schedule?"

**Risk & Resilience:**
- "What are the key risks for a building in seismic Zone IV?"
- "How do I design for flood resilience?"
- "What safety standards should I follow (IS codes)?"

**Technical Guidance:**
- "What reinforcement design for 10-floor RCC building?"
- "How to select appropriate soil investigation depth?"
- "Best practices for formwork in tropical climate?"

---

## 📞 Support

- **Groq Issues:** https://support.groq.com
- **BuildAtlas Issues:** Check GitHub issues
- **API Documentation:** https://console.groq.com/docs

---

## ✨ Coming Soon

- Integration with backend ML model for hybrid predictions
- Multi-turn conversation memory
- Export chat history as PDF reports
- Copilot training on Indian construction standards (IS 800, IS 1893, IS 13920)

---

**Your AI Construction Engineer is Ready! 🎉**

