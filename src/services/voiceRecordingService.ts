export interface VoiceRecording {
  id: string
  audioBlob: Blob
  audioUrl: string
  duration: number
  transcript?: string
  createdAt: Date
}

export interface VoiceCall {
  id: string
  personaId: string
  personaName: string
  status: 'idle' | 'recording' | 'processing' | 'completed' | 'error'
  recording?: VoiceRecording
  transcript?: string
  error?: string
}

class VoiceRecordingService {
  private mediaRecorder: MediaRecorder | null = null
  private audioChunks: Blob[] = []
  private stream: MediaStream | null = null
  private currentCall: VoiceCall | null = null
  private recognition: any | null = null

  async requestMicrophonePermission(): Promise<boolean> {
    try {
      // Ensure we're in a secure context; browsers block mic on non-secure origins
      if (typeof window !== 'undefined' && !window.isSecureContext) {
        throw new Error('Microphone requires a secure context (use http://localhost or HTTPS)')
      }

      const constraints: MediaStreamConstraints = {
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      }

      // Modern API
      if (typeof navigator !== 'undefined' && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        this.stream = await navigator.mediaDevices.getUserMedia(constraints)
        return true
      }

      // Legacy getUserMedia fallbacks
      const legacyGetUserMedia: any = (navigator as any).getUserMedia || (navigator as any).webkitGetUserMedia || (navigator as any).mozGetUserMedia
      if (legacyGetUserMedia) {
        this.stream = await new Promise<MediaStream>((resolve, reject) => {
          legacyGetUserMedia.call(navigator, constraints, resolve, reject)
        })
        return true
      }

      throw new Error('getUserMedia is not available in this browser')
    } catch (error) {
      console.error('Microphone permission denied:', error)
      return false
    }
  }

  async startRecording(personaId: string, personaName: string, onTranscript?: (text: string) => void): Promise<VoiceCall> {
    try {
      // Request microphone permission
      const hasPermission = await this.requestMicrophonePermission()
      if (!hasPermission) {
        throw new Error('Microphone permission denied')
      }

      if (!this.stream) {
        throw new Error('No audio stream available')
      }

      // Create new call
      const call: VoiceCall = {
        id: `call_${Date.now()}`,
        personaId,
        personaName,
        status: 'recording'
      }

      this.currentCall = call
      this.audioChunks = []

      // Set up MediaRecorder
      this.mediaRecorder = new MediaRecorder(this.stream, {
        mimeType: 'audio/webm;codecs=opus'
      })

      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.audioChunks.push(event.data)
        }
      }

      this.mediaRecorder.onstop = () => {
        this.processRecording()
      }

      this.mediaRecorder.onerror = (event) => {
        console.error('MediaRecorder error:', event)
        if (this.currentCall) {
          this.currentCall.status = 'error'
          this.currentCall.error = 'Recording failed'
        }
      }

      // Optionally start live speech recognition (browser API)
      try {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
        if (SpeechRecognition) {
          console.log('Starting speech recognition...');
          this.recognition = new SpeechRecognition()
          this.recognition.continuous = true
          this.recognition.interimResults = true
          this.recognition.lang = 'en-US'

          let rolling = ''
          this.recognition.onresult = (event: any) => {
            console.log('Speech recognition result:', event);
            let finalText = ''
            for (let i = event.resultIndex; i < event.results.length; i++) {
              const chunk = event.results[i][0].transcript
              if (event.results[i].isFinal) finalText += chunk + ' '
              else rolling = chunk
            }
            const combined = (call.transcript || '') + finalText + (rolling ? '' : '')
            call.transcript = combined.trim()
            const fullTranscript = (call.transcript + (rolling ? ' ' + rolling : '')).trim();
            console.log('Transcript updated:', fullTranscript);
            if (onTranscript) onTranscript(fullTranscript)
          }

          this.recognition.onerror = (e: any) => {
            console.error('Speech recognition error:', e);
            if (onTranscript) onTranscript('⚠️ Speech recognition not available. Recording audio only.');
          }

          this.recognition.onstart = () => {
            console.log('Speech recognition started');
            if (onTranscript) onTranscript('🎤 Listening... (speak now)');
          }

          this.recognition.start()
        } else {
          console.warn('Speech recognition not supported');
          if (onTranscript) onTranscript('⚠️ Live transcription not supported in this browser. Recording audio only.');
        }
      } catch (err) {
        console.error('Failed to start speech recognition:', err);
        if (onTranscript) onTranscript('⚠️ Live transcription unavailable. Recording audio only.');
      }

      // Start recording
      this.mediaRecorder.start(1000) // Collect data every second

      return call
    } catch (error) {
      console.error('Error starting recording:', error)
      throw error
    }
  }

  stopRecording(): VoiceRecording | null {
    if (!this.mediaRecorder || this.mediaRecorder.state === 'inactive') {
      return null
    }

    this.mediaRecorder.stop()
    if (this.recognition) {
      try { this.recognition.stop() } catch { /* noop */ }
      this.recognition = null
    }
    return this.currentCall?.recording || null
  }

  private async processRecording() {
    if (!this.currentCall || this.audioChunks.length === 0) {
      return
    }

    try {
      this.currentCall.status = 'processing'

      // Create audio blob
      const audioBlob = new Blob(this.audioChunks, { type: 'audio/webm' })
      const audioUrl = URL.createObjectURL(audioBlob)

      // Calculate duration (approximate)
      const duration = this.audioChunks.length // Rough estimate

      const recording: VoiceRecording = {
        id: `recording_${Date.now()}`,
        audioBlob,
        audioUrl,
        duration,
        createdAt: new Date()
      }

      this.currentCall.recording = recording
      this.currentCall.status = 'completed'

      // Clean up
      this.cleanup()
    } catch (error) {
      console.error('Error processing recording:', error)
      this.currentCall.status = 'error'
      this.currentCall.error = 'Processing failed'
    }
  }

  async transcribeRecording(recording: VoiceRecording): Promise<string> {
    try {
      // Convert audio to text using Web Speech API or external service
      // For now, we'll use a simple placeholder
      return await this.transcribeWithWebSpeechAPI(recording)
    } catch (error) {
      console.error('Error transcribing recording:', error)
      return 'Transcription failed'
    }
  }

  private async transcribeWithWebSpeechAPI(recording: VoiceRecording): Promise<string> {
    return new Promise((resolve, reject) => {
      if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        reject(new Error('Speech recognition not supported'))
        return
      }

      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      const recognition = new SpeechRecognition()

      recognition.continuous = true
      recognition.interimResults = false
      recognition.lang = 'en-US'

      let transcript = ''

      recognition.onresult = (event: any) => {
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript + ' '
        }
      }

      recognition.onend = () => {
        resolve(transcript.trim())
      }

      recognition.onerror = (event: any) => {
        reject(new Error(`Speech recognition error: ${event.error}`))
      }

      // Start recognition
      recognition.start()

      // Stop after 30 seconds (max call duration)
      setTimeout(() => {
        recognition.stop()
      }, 30000)
    })
  }

  getCurrentCall(): VoiceCall | null {
    return this.currentCall
  }

  cleanup() {
    if (this.mediaRecorder) {
      this.mediaRecorder = null
    }
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop())
      this.stream = null
    }
    this.audioChunks = []
  }

  // Play audio recording
  playRecording(recording: VoiceRecording): Promise<void> {
    return new Promise((resolve, reject) => {
      const audio = new Audio(recording.audioUrl)
      audio.onended = () => resolve()
      audio.onerror = () => reject(new Error('Failed to play recording'))
      audio.play()
    })
  }

  // Download recording
  downloadRecording(recording: VoiceRecording, filename?: string): void {
    const link = document.createElement('a')
    link.href = recording.audioUrl
    link.download = filename || `recording_${recording.id}.webm`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }
}

export const voiceRecordingService = new VoiceRecordingService()
