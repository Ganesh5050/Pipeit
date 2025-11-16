import React, { useState } from 'react';
import { useTunnel } from '@/hooks/useTunnel';
import { voiceRecordingService, VoiceCall } from '@/services/voiceRecordingService';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, ArrowLeft, Users, TrendingUp, Mic, MicOff, Play, Download } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

type AnalysisPhase = 'idle' | 'analyzing' | 'completed' | 'focus-group';

const Tunnel: React.FC = () => {
  const navigate = useNavigate();
  const [analysisPhase, setAnalysisPhase] = useState<AnalysisPhase>('idle');
  const [userIdea, setUserIdea] = useState('');
  const [userId] = useState('demo-user-123'); // In real app, this would come from auth
  const [currentVoiceCall, setCurrentVoiceCall] = useState<VoiceCall | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  
  const {
    analysis,
    isLoading,
    error,
    analyzeIdea,
    clearError,
  } = useTunnel();

  const handleAnalyze = async () => {
    if (!userIdea.trim()) {
      alert('Please enter an idea to analyze!');
      return;
    }

    console.log('=== TUNNEL SIMULATION START ===');
    console.log('User idea:', userIdea);
    
    setAnalysisPhase('analyzing');
    await analyzeIdea(userId, userIdea);
    setAnalysisPhase('completed');
    console.log('=== TUNNEL SIMULATION COMPLETE ===');
  };

  const handleFocusGroup = () => {
    console.log('=== FOCUS GROUP ACTIVATED ===');
    setAnalysisPhase('focus-group');
  };

  const handleNodeClick = (persona: any) => {
    console.log('=== PERSONA CLICKED ===');
    console.log('Clicked persona:', persona);
    
    // Show persona info and enable voice call
    if (analysis && persona.id) {
      const personaData = analysis.focusGroupPersonas.find(p => p.id === persona.id);
      if (personaData) {
        // Start voice call with this specific persona
        handleVoiceCall(persona.id);
      }
    }
  };

  const handleVoiceCall = async (personaId: string) => {
    if (!analysis) return;
    
    const persona = analysis.focusGroupPersonas.find(p => p.id === personaId);
    if (!persona) return;

    try {
      if (isRecording) {
        // Stop recording
        const recording = voiceRecordingService.stopRecording();
        setIsRecording(false);
        
        if (recording && currentVoiceCall) {
          // Process the recording
          const transcript = await voiceRecordingService.transcribeRecording(recording);
          setCurrentVoiceCall({
            ...currentVoiceCall,
            status: 'completed',
            recording,
            transcript
          });
        }
      } else {
        // Start recording
        const call = await voiceRecordingService.startRecording(personaId, persona.name);
        setCurrentVoiceCall(call);
        setIsRecording(true);
      }
    } catch (error) {
      console.error('Voice call error:', error);
      alert('Voice recording failed. Please check microphone permissions.');
    }
  };

  // Helper function to get country flag emoji
  const getCountryFlag = (location: string) => {
    const countryMap: { [key: string]: string } = {
      'San Francisco, CA': '🇺🇸',
      'Austin, TX': '🇺🇸',
      'Boston, MA': '🇺🇸',
      'New York, NY': '🇺🇸',
      'Chicago, IL': '🇺🇸',
      'Miami, FL': '🇺🇸',
      'Detroit, MI': '🇺🇸',
      'Seattle, WA': '🇺🇸',
      'Toronto, Canada': '🇨🇦',
      'Mexico City, Mexico': '🇲🇽',
      'Berlin, Germany': '🇩🇪',
      'London, UK': '🇬🇧',
      'Paris, France': '🇫🇷',
      'Milan, Italy': '🇮🇹',
      'Warsaw, Poland': '🇵🇱',
      'Copenhagen, Denmark': '🇩🇰',
      'Moscow, Russia': '🇷🇺',
      'Tokyo, Japan': '🇯🇵',
      'Mumbai, India': '🇮🇳',
      'Shanghai, China': '🇨🇳',
      'Seoul, South Korea': '🇰🇷',
      'São Paulo, Brazil': '🇧🇷',
      'Buenos Aires, Argentina': '🇦🇷',
      'Lagos, Nigeria': '🇳🇬',
      'Cairo, Egypt': '🇪🇬',
      'Sydney, Australia': '🇦🇺',
      'Melbourne, Australia': '🇦🇺',
      'Auckland, New Zealand': '🇳🇿'
    };
    return countryMap[location] || '🌍';
  };

  return (
    <div className="w-full h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-black/20"></div>
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-pink-500/10"></div>
      
      {/* Floating Particles Background */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(50)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-white/20 rounded-full animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${2 + Math.random() * 3}s`
            }}
          />
        ))}
      </div>

      {/* Tunnel Input Panel */}
      <div className="absolute top-8 left-8 z-10">
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 max-w-md">
          <h1 className="text-2xl font-bold text-white mb-4 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            🌀 Tunnel
          </h1>
          <p className="text-white/70 text-sm mb-4">
            Send your idea through the AI tunnel and get instant global feedback
          </p>
          
          <div className="space-y-4">
            <div>
              <label className="block text-white/80 text-sm mb-2">Your Idea</label>
              <textarea
                value={userIdea}
                onChange={(e) => setUserIdea(e.target.value)}
                placeholder="What if there was an app that translates emotions into music?"
                className="w-full h-24 bg-white/10 border border-white/20 rounded-lg p-3 text-white placeholder-white/50 resize-none focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={handleAnalyze}
                disabled={isLoading}
                className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105"
              >
                {isLoading ? '🌊 Traveling Through Tunnel...' : '🚀 Launch Into Tunnel'}
              </button>
              
              {analysis && (
                <button
                  onClick={handleFocusGroup}
                  className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105"
                >
                  🎯 Focus Group
                </button>
              )}
            </div>
          </div>
          
          {/* Status Indicator */}
          <div className="mt-4 p-3 bg-white/5 rounded-lg">
            <div className="flex items-center gap-2 text-sm">
              <div className={`w-2 h-2 rounded-full ${
                !analysis && !isLoading ? 'bg-gray-400' :
                isLoading ? 'bg-blue-400 animate-pulse' :
                analysis ? 'bg-green-400' :
                'bg-purple-400'
              }`} />
              <span className="text-white/80">
                {!analysis && !isLoading ? 'Ready to launch' :
                 isLoading ? 'AI agents processing...' :
                 analysis ? 'Global feedback received' :
                 'Focus group active'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Neural Network Overlay */}
      {isLoading && (
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
            <div className="w-96 h-96 border border-blue-400/30 rounded-full animate-spin">
              <div className="w-full h-full border border-purple-400/20 rounded-full animate-spin" style={{animationDirection: 'reverse', animationDuration: '3s'}}>
                <div className="w-full h-full border border-pink-400/10 rounded-full animate-spin" style={{animationDuration: '2s'}}>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Voice Call Status */}
      {currentVoiceCall && (
        <div className="absolute top-8 right-8 z-10">
          <div className={`backdrop-blur-md border rounded-2xl p-4 ${
            isRecording ? 'bg-red-500/20 border-red-500/30' : 
            currentVoiceCall.status === 'completed' ? 'bg-green-500/20 border-green-500/30' :
            'bg-blue-500/20 border-blue-500/30'
          }`}>
            <div className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full animate-pulse ${
                isRecording ? 'bg-red-400' : 
                currentVoiceCall.status === 'completed' ? 'bg-green-400' :
                'bg-blue-400'
              }`}></div>
              <span className={`font-medium ${
                isRecording ? 'text-red-300' : 
                currentVoiceCall.status === 'completed' ? 'text-green-300' :
                'text-blue-300'
              }`}>
                {isRecording ? `Recording with ${currentVoiceCall.personaName}...` :
                 currentVoiceCall.status === 'completed' ? `Call completed with ${currentVoiceCall.personaName}` :
                 `Calling ${currentVoiceCall.personaName}...`}
              </span>
              {isRecording && (
                <button 
                  onClick={() => handleVoiceCall(currentVoiceCall.personaId)}
                  className="px-3 py-1 bg-red-500/20 hover:bg-red-500/30 text-red-300 text-xs rounded transition-colors"
                >
                  <MicOff className="w-3 h-3 mr-1" />
                  Stop
                </button>
              )}
            </div>
            
            {currentVoiceCall.transcript && (
              <div className="mt-3 text-xs text-white/80 bg-black/20 rounded p-2">
                <strong>Transcript:</strong> "{currentVoiceCall.transcript}"
              </div>
            )}
            
            {currentVoiceCall.recording && (
              <div className="mt-2 flex gap-2">
                <button 
                  onClick={() => voiceRecordingService.playRecording(currentVoiceCall.recording!)}
                  className="px-2 py-1 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 text-xs rounded transition-colors"
                >
                  <Play className="w-3 h-3 mr-1" />
                  Play
                </button>
                <button 
                  onClick={() => voiceRecordingService.downloadRecording(currentVoiceCall.recording!)}
                  className="px-2 py-1 bg-green-500/20 hover:bg-green-500/30 text-green-300 text-xs rounded transition-colors"
                >
                  <Download className="w-3 h-3 mr-1" />
                  Download
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* AI Agent Responses Panel */}
      {analysis && (
        <div className="absolute bottom-8 right-8 z-10">
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 max-w-md">
            <h3 className="text-lg font-bold text-white mb-4">🌍 Global AI Feedback</h3>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {analysis.reactions.map((reaction, index) => {
                const persona = analysis.focusGroupPersonas[index];
                if (!persona) return null;
                
                const countryFlag = getCountryFlag(persona.location);
                const reactionColor = reaction.reaction === 'positive' ? 'text-green-400' : 
                                   reaction.reaction === 'neutral' ? 'text-orange-400' : 'text-red-400';
                
                return (
                  <div key={persona.id} className="bg-white/5 rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-xs">
                        {countryFlag}
                      </div>
                      <span className="text-white/80 text-sm font-medium">{persona.name}, {persona.role}</span>
                      <span className={`text-xs ${reactionColor}`}>{reaction.reaction}</span>
                    </div>
                    <p className="text-white/70 text-sm">"{reaction.reasoning}"</p>
                    <button 
                      onClick={() => handleVoiceCall(persona.id)}
                      className={`mt-2 px-3 py-1 text-xs rounded transition-colors ${
                        isRecording && currentVoiceCall?.personaId === persona.id
                          ? 'bg-red-500/20 hover:bg-red-500/30 text-red-300'
                          : 'bg-blue-500/20 hover:bg-blue-500/30 text-blue-300'
                      }`}
                    >
                      {isRecording && currentVoiceCall?.personaId === persona.id ? (
                        <>
                          <MicOff className="w-3 h-3 mr-1" />
                          Stop Recording
                        </>
                      ) : (
                        <>
                          <Mic className="w-3 h-3 mr-1" />
                          Record with {persona.name}
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tunnel;
