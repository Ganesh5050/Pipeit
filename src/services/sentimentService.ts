import { Country } from '@/types/country';
import { Persona } from '@/types/persona';
import { analyzeSentiment, calculateMarketSentiment } from '@/utils/sentimentAnalysis';

export class SentimentService {
  private static instance: SentimentService;

  private constructor() {}

  public static getInstance(): SentimentService {
    if (!SentimentService.instance) {
      SentimentService.instance = new SentimentService();
    }
    return SentimentService.instance;
  }

  public analyzePersonaSentiment(persona: Persona, idea: string) {
    return analyzeSentiment(persona, idea);
  }

  public analyzeMarketSentiment(countries: Country[]) {
    return calculateMarketSentiment(countries);
  }

  public getMarketInsights(countries: Country[]) {
    const sentiment = this.analyzeMarketSentiment(countries);
    const insights = [];

    if (sentiment.percentage.positive > 60) {
      insights.push('Strong market validation - high positive sentiment');
    } else if (sentiment.percentage.positive > 40) {
      insights.push('Moderate market interest - mixed sentiment');
    } else {
      insights.push('Market resistance - low positive sentiment');
    }

    if (sentiment.percentage.negative > 40) {
      insights.push('Significant market concerns need addressing');
    }

    if (sentiment.percentage.neutral > 50) {
      insights.push('Large neutral segment - opportunity for education');
    }

    return insights;
  }

  public getRecommendations(countries: Country[]) {
    const sentiment = this.analyzeMarketSentiment(countries);
    const recommendations = [];

    if (sentiment.percentage.positive < 30) {
      recommendations.push('Consider pivoting the product concept');
      recommendations.push('Address core market pain points more directly');
    }

    if (sentiment.percentage.neutral > 40) {
      recommendations.push('Develop clearer value proposition');
      recommendations.push('Create educational content for market');
    }

    if (sentiment.percentage.negative > 30) {
      recommendations.push('Conduct deeper market research');
      recommendations.push('Iterate based on negative feedback');
    }

    return recommendations;
  }
}
