import { cohereService, PersonaProfile, PersonaReaction } from './cohereService'
import { vapiService, VapiCall } from './vapiService'
import { databaseService, Session, User } from './databaseService'
import { GLOBAL_PERSONAS } from '@/data/globalPersonas'

export interface MarketAnalysis {
  sessionId: string
  idea: string
  reactions: PersonaReaction[]
  insights: string
  focusGroupPersonas: PersonaProfile[]
  globalPersonas: PersonaProfile[]
  sentiment: {
    positive: number
    neutral: number
    negative: number
  }
  topConcerns: string[]
  topSuggestions: string[]
  viralCoefficient?: number
  globalDeployment?: {
    totalReactions: number
    continentBreakdown: { [continent: string]: number }
    industryBreakdown: { [industry: string]: number }
  }
}

export class TunnelService {
  // Initialize personas in the database
  async initializePersonas(): Promise<PersonaProfile[]> {
    const existingPersonas = await databaseService.getPersonas()
    if (existingPersonas.length > 0) {
      return existingPersonas
    }

    // Use global personas dataset
    return await databaseService.createMultiplePersonas(GLOBAL_PERSONAS)
  }

  // Main analysis function
  async analyzeIdea(userId: string, idea: string): Promise<MarketAnalysis> {
    // Initialize personas if needed
    const allPersonas = await this.initializePersonas()
    
    // Create session
    const session = await databaseService.createSession(userId, idea)
    
    // Step 1: Select focus group using Cohere reranking
    const focusGroupPersonas = await cohereService.rerankPersonas(idea, allPersonas)
    
    // Step 2: Generate reactions from focus group
    const focusGroupReactions: PersonaReaction[] = []
    for (const persona of focusGroupPersonas) {
      const reaction = await cohereService.generatePersonaReaction(persona, idea)
      focusGroupReactions.push(reaction)
      await databaseService.addReactionToSession(session.id, reaction)
    }
    
    // Step 3: Generate insights
    const insights = await cohereService.generateInsights(focusGroupReactions)
    await databaseService.updateSessionInsights(session.id, insights)
    
    // Step 4: Calculate sentiment
    const sentiment = this.calculateSentiment(focusGroupReactions)
    
    // Step 5: Extract top concerns and suggestions
    const topConcerns = this.extractTopItems(focusGroupReactions, 'concerns')
    const topSuggestions = this.extractTopItems(focusGroupReactions, 'suggestions')
    
    // Step 6: Calculate viral coefficient
    const viralCoefficient = this.calculateViralCoefficient(focusGroupReactions, focusGroupPersonas)
    
    // Step 7: Global deployment simulation (optional)
    const globalDeployment = await this.simulateGlobalDeployment(idea, allPersonas)
    
    return {
      sessionId: session.id,
      idea,
      reactions: focusGroupReactions,
      insights,
      focusGroupPersonas,
      globalPersonas: allPersonas,
      sentiment,
      topConcerns,
      topSuggestions,
      viralCoefficient,
      globalDeployment
    }
  }

  // Start voice conversation with persona
  async startVoiceConversation(personaId: string, idea: string, reaction?: PersonaReaction): Promise<VapiCall> {
    const persona = await databaseService.getPersonaById(personaId)
    if (!persona) throw new Error('Persona not found')
    
    return await vapiService.startCall(persona, idea, reaction)
  }

  // Get voice call status
  async getVoiceCallStatus(callId: string): Promise<VapiCall> {
    return await vapiService.getCallStatus(callId)
  }

  // End voice call
  async endVoiceCall(callId: string): Promise<void> {
    return await vapiService.endCall(callId)
  }

  // Get call transcript
  async getCallTranscript(callId: string): Promise<string> {
    return await vapiService.getCallTranscript(callId)
  }

  // Get call recording
  async getCallRecording(callId: string): Promise<string> {
    return await vapiService.getCallRecording(callId)
  }

  // Session management
  async getUserSessions(userId: string): Promise<Session[]> {
    return await databaseService.getSessions(userId)
  }

  async getSession(sessionId: string): Promise<Session | null> {
    return await databaseService.getSessionById(sessionId)
  }

  async getUserStats(userId: string) {
    return await databaseService.getSessionStats(userId)
  }

  // Global deployment simulation
  async simulateGlobalDeployment(idea: string, allPersonas: PersonaProfile[]): Promise<{
    totalReactions: number
    continentBreakdown: { [continent: string]: number }
    industryBreakdown: { [industry: string]: number }
  }> {
    // Simulate reactions from all personas (in real implementation, this would be parallel processing)
    const continentBreakdown: { [continent: string]: number } = {}
    const industryBreakdown: { [industry: string]: number } = {}
    let totalReactions = 0

    // Sample a subset for performance (in real implementation, process all)
    const sampleSize = Math.min(50, allPersonas.length)
    const sampledPersonas = allPersonas.slice(0, sampleSize)

    for (const persona of sampledPersonas) {
      try {
        const reaction = await cohereService.generatePersonaReaction(persona, idea)
        totalReactions++

        // Count by continent
        const continent = (persona as any).continent || 'Unknown'
        continentBreakdown[continent] = (continentBreakdown[continent] || 0) + 1

        // Count by industry
        industryBreakdown[persona.industry] = (industryBreakdown[persona.industry] || 0) + 1
      } catch (error) {
        console.error(`Error processing persona ${persona.name}:`, error)
      }
    }

    return {
      totalReactions,
      continentBreakdown,
      industryBreakdown
    }
  }

  // Calculate viral coefficient based on persona characteristics and reactions
  private calculateViralCoefficient(reactions: PersonaReaction[], personas: PersonaProfile[]): number {
    let viralScore = 0
    let totalWeight = 0

    reactions.forEach((reaction, index) => {
      const persona = personas[index]
      if (!persona) return

      // Weight based on persona characteristics
      let weight = 1
      
      // Higher weight for influential personas
      if (persona.role.includes('Manager') || persona.role.includes('Director') || persona.role.includes('CTO')) {
        weight *= 1.5
      }
      
      // Higher weight for tech-savvy personas
      if (persona.psychographics.techAdoption === 'early') {
        weight *= 1.3
      }
      
      // Higher weight for extraverted personas
      if (persona.personality.extraversion >= 7) {
        weight *= 1.2
      }

      // Positive reactions contribute more to viral coefficient
      if (reaction.reaction === 'positive') {
        viralScore += weight * 2
      } else if (reaction.reaction === 'neutral') {
        viralScore += weight * 1
      } else {
        viralScore += weight * 0.5
      }

      totalWeight += weight
    })

    // Normalize to 0-10 scale
    const viralCoefficient = totalWeight > 0 ? (viralScore / totalWeight) * 2 : 0
    return Math.min(10, Math.max(0, viralCoefficient))
  }

  // Auto-save functionality
  async autoSaveSession(sessionId: string, data: any): Promise<void> {
    try {
      await databaseService.updateSession(sessionId, data)
    } catch (error) {
      console.error('Auto-save failed:', error)
    }
  }

  // Helper methods
  private calculateSentiment(reactions: PersonaReaction[]): { positive: number; neutral: number; negative: number } {
    const sentiment = { positive: 0, neutral: 0, negative: 0 }
    
    reactions.forEach(reaction => {
      sentiment[reaction.reaction]++
    })
    
    return sentiment
  }

  private extractTopItems(reactions: PersonaReaction[], type: 'concerns' | 'suggestions'): string[] {
    const items: string[] = []
    
    reactions.forEach(reaction => {
      if (reaction[type]) {
        items.push(...reaction[type]!)
      }
    })
    
    // Count frequency and return top 5
    const frequency: { [key: string]: number } = {}
    items.forEach(item => {
      frequency[item] = (frequency[item] || 0) + 1
    })
    
    return Object.entries(frequency)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([item]) => item)
  }
}

export const tunnelService = new TunnelService()