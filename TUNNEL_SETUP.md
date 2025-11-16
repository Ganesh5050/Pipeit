# Tunnel AI Market Research Platform

A comprehensive AI-powered market research platform that simulates product ideas against intelligent personas in real-time.

## 🚀 Features

- **AI-Powered Persona Generation**: 8+ unique personas with detailed demographics and psychographics
- **Real-time Market Analysis**: Get instant feedback from AI personas using Cohere AI
- **Voice Conversations**: Talk directly with personas using Vapi voice AI
- **Session Management**: Save and track all your market research sessions
- **Interactive 3D Globe**: Visualize market reactions across different regions
- **Focus Group Simulation**: AI automatically selects the most relevant personas for your idea

## 🛠️ Tech Stack

- **Frontend**: React, TypeScript, Tailwind CSS, Shadcn/ui
- **Backend**: Next.js API Routes
- **Database**: Supabase (PostgreSQL)
- **AI Services**: Cohere AI, Vapi Voice AI
- **3D Graphics**: Three.js, React Three Fiber

## 📋 Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account
- Cohere AI API key
- Vapi API key

## 🔧 Setup Instructions

### 1. Clone and Install Dependencies

```bash
git clone <your-repo-url>
cd tunnel-ai-platform
npm install
```

### 2. Environment Variables

Create a `.env.local` file in the root directory:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://giapfmvpowrmvbjpxtym.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdpYXBmbXZwb3dybXZianB4dHltIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA3MzkyNzQsImV4cCI6MjA3NjMxNTI3NH0.UJQH_CN8iU6GHU36-mNewovkE71CZ34d2EEHC3mEEIY
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdpYXBmbXZwb3dybXZianB4dHltIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MDczOTI3NCwiZXhwIjoyMDc2MzE1Mjc0fQ._a0QcNoyoArvj9Z0nyiVVZwRK4sRFG5B-cmNf3U4QaY

# Cohere AI API
COHERE_API_KEY=zp59e58wo6Kxburfke7mf21H3iLWiWLZAnM5i2Pf

# Vapi Voice AI API
VAPI_API_KEY=3f28ddbd-1f75-4f5e-b05a-21fc49f50255

# Project Configuration
NEXT_PUBLIC_PROJECT_ID=giapfmvpowrmvbjpxtym
```

### 3. Database Setup

1. Go to your Supabase project dashboard
2. Navigate to the SQL Editor
3. Copy and paste the contents of `database-schema.sql`
4. Run the SQL script to create tables and sample data

### 4. Start Development Server

```bash
npm run dev
```

Visit `http://localhost:3000` to see your application.

## 📁 Project Structure

```
src/
├── components/          # React components
│   ├── ui/             # Shadcn/ui components
│   ├── Globe.tsx       # 3D globe component
│   └── TunnelDemo.tsx  # Main demo component
├── hooks/              # Custom React hooks
│   └── useTunnel.ts   # Main tunnel hook
├── lib/                # Utility libraries
│   └── supabase.ts    # Supabase client
├── services/           # API services
│   ├── cohereService.ts    # Cohere AI integration
│   ├── vapiService.ts      # Vapi voice AI integration
│   ├── databaseService.ts  # Database operations
│   └── tunnelService.ts    # Main service orchestrator
├── app/                # Next.js app directory
│   └── api/           # API routes
│       ├── analyze/   # Market analysis endpoint
│       └── voice/     # Voice call endpoints
└── pages/             # Page components
```

## 🔌 API Integration

### Cohere AI Service
- **Persona Generation**: Generate realistic persona reactions
- **Reranking**: Select most relevant personas for focus groups
- **Insights**: Generate comprehensive market analysis

### Vapi Voice AI Service
- **Voice Calls**: Start voice conversations with personas
- **Dynamic Voices**: Select appropriate voices based on persona demographics
- **Real-time**: WebRTC-based voice streaming

### Supabase Database
- **User Management**: Authentication and user profiles
- **Session Storage**: Save analysis sessions and reactions
- **Persona Storage**: Store persona profiles and interactions

## 🎯 Usage Examples

### Basic Market Analysis

```typescript
import { useTunnel } from '@/hooks/useTunnel'

function MyComponent() {
  const { analyzeIdea, analysis, isLoading } = useTunnel()
  
  const handleAnalyze = async () => {
    await analyzeIdea('user-123', 'AI-powered fitness app')
  }
  
  return (
    <div>
      <button onClick={handleAnalyze} disabled={isLoading}>
        {isLoading ? 'Analyzing...' : 'Analyze Idea'}
      </button>
      
      {analysis && (
        <div>
          <h3>Market Sentiment</h3>
          <p>Positive: {analysis.sentiment.positive}</p>
          <p>Neutral: {analysis.sentiment.neutral}</p>
          <p>Negative: {analysis.sentiment.negative}</p>
        </div>
      )}
    </div>
  )
}
```

### Voice Conversations

```typescript
import { useTunnel } from '@/hooks/useTunnel'

function VoiceComponent() {
  const { startVoiceCall, activeCall, endVoiceCall } = useTunnel()
  
  const handleCall = async (personaId: string) => {
    await startVoiceCall(personaId, 'AI-powered fitness app')
  }
  
  return (
    <div>
      <button onClick={() => handleCall('persona-123')}>
        Call Persona
      </button>
      
      {activeCall && (
        <div>
          <p>Call Status: {activeCall.status}</p>
          <button onClick={() => endVoiceCall(activeCall.id)}>
            End Call
          </button>
        </div>
      )}
    </div>
  )
}
```

## 🚀 Deployment

### Vercel Deployment

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

### Environment Variables for Production

Make sure to set these in your production environment:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `COHERE_API_KEY`
- `VAPI_API_KEY`

## 📊 API Limits & Costs

### Cohere AI (FREE Tier)
- **Limit**: 1,000 API calls/month
- **Usage**: ~200 calls per analysis session
- **Cost**: $0 (within limits)

### Vapi Voice AI
- **Limit**: Varies by plan
- **Usage**: ~$0.10-0.50 per minute
- **Cost**: Depends on call duration

### Supabase (FREE Tier)
- **Database**: 500MB storage
- **Requests**: 50,000/month
- **Cost**: $0 (within limits)

## 🔧 Troubleshooting

### Common Issues

1. **Supabase Connection Error**
   - Check your environment variables
   - Verify your Supabase project is active

2. **Cohere API Error**
   - Check your API key
   - Verify you haven't exceeded rate limits

3. **Vapi Call Issues**
   - Ensure your API key is valid
   - Check Vapi dashboard for call status

### Debug Mode

Enable debug logging by setting:
```env
NODE_ENV=development
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support, please:
1. Check the troubleshooting section
2. Review the API documentation
3. Open an issue on GitHub

---

**Built with ❤️ using React, Next.js, and AI**
