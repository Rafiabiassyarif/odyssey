import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Compass,
  Heart,
  Mic,
  MicOff,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { PlayerProfile } from '../types/game';
import { DEFAULT_CUSTOMIZATION } from '../data/customization';
import type {
  EmotionalChoice,
  ExplorationConversation,
} from '../data/socialEmotions';
import { StudentAvatar, type AvatarPose } from './StudentAvatar';
import { soundFx } from '../utils/sound';
import {
  inferGenderFromBodyStyle,
  matchSpokenChoiceIndex,
  voiceEngine,
  type VoiceGender,
} from '../utils/voice';
import { resolvePlayerAudioId } from '../data/pemeranSuara';
import { DevVoiceSourceBadge } from './DevVoiceSourceBadge';

interface ExplorationDialogueModalProps {
  profile: PlayerProfile;
  conversation: ExplorationConversation;
  alreadyRewarded: boolean;
  onSelectChoice: (choice: EmotionalChoice) => void;
  onClose: () => void;
}

type DialogueStage = 'opening' | 'hero_reply' | 'partner_react';

/**
 * Bottom-anchored JRPG Voiced & Emotional Conversation Panel for Island Exploration.
 * Keeps the upper 3D viewport completely open so players watch the 3D Hero and 3D Friend/Mentor
 * emote, gesture, and display 3D floating emotion bubbles while conversing aloud.
 */
export const ExplorationDialogueModal: React.FC<ExplorationDialogueModalProps> = ({
  profile,
  conversation,
  alreadyRewarded,
  onSelectChoice,
  onClose,
}) => {
  const [stage, setStage] = useState<DialogueStage>('opening');
  const [chosen, setChosen] = useState<EmotionalChoice | null>(null);
  const [voiceOn, setVoiceOn] = useState<boolean>(voiceEngine.enabled);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [transcript, setTranscript] = useState<string>('');
  const [micNote, setMicNote] = useState<string>('');
  const [typedCount, setTypedCount] = useState<number>(0);

  const stageTimerRef = useRef<number | null>(null);
  const blipCounterRef = useRef<number>(0);

  const activeSpeakerText =
    stage === 'opening'
      ? conversation.openingLine
      : stage === 'hero_reply' && chosen
      ? chosen.heroSpokenLine
      : chosen?.partnerReply ?? conversation.openingLine;

  const activeAudioId =
    stage === 'opening'
      ? conversation.openingAudioId
      : stage === 'hero_reply' && chosen?.heroAudioId
      ? resolvePlayerAudioId(chosen.heroAudioId, profile.customization.bodyStyle)
      : chosen?.partnerReplyAudioId;

  const activeSpeakerName =
    stage === 'hero_reply' ? profile.name : conversation.speakerName;

  const activeSpeakerRole =
    stage === 'hero_reply'
      ? `Pelajar ${profile.tier} · ${chosen?.emotionTag ?? 'Menjawab'}`
      : conversation.speakerRole;

  const activeEmotionLabel =
    stage === 'opening'
      ? conversation.initialMoodLabel
      : stage === 'hero_reply'
      ? chosen?.emotionTag ?? 'Berbicara'
      : chosen?.partnerEmotionLabel ?? conversation.initialMoodLabel;

  const activeRole =
    stage === 'hero_reply'
      ? 'hero'
      : conversation.kind === 'friend'
      ? 'friend'
      : 'mentor';

  const activeGender: VoiceGender =
    stage === 'hero_reply'
      ? inferGenderFromBodyStyle(profile.customization.bodyStyle)
      : conversation.speakerGender;

  const activeVoiceEmotion =
    stage === 'opening'
      ? conversation.initialVoiceEmotion
      : stage === 'hero_reply'
      ? 'excited'
      : chosen?.partnerVoiceEmotion ?? 'happy';

  const activePartnerPose: AvatarPose =
    stage === 'opening'
      ? conversation.initialPartnerPose
      : chosen?.partnerPose ?? 'happy';

  const activeHeroPose: AvatarPose = chosen?.heroPose ?? 'idle';

  // Subscribe to voiceEngine speaking state
  useEffect(() => {
    const unsub = voiceEngine.subscribeSpeaking(setIsSpeaking);
    return () => {
      unsub();
      voiceEngine.stopSpeaking();
      voiceEngine.stopListening();
      if (stageTimerRef.current !== null) {
        window.clearTimeout(stageTimerRef.current);
      }
    };
  }, []);

  // Typewriter reveal + subtle JRPG character voice blips
  useEffect(() => {
    setTypedCount(0);
    blipCounterRef.current = 0;
  }, [activeSpeakerText]);

  useEffect(() => {
    if (typedCount >= activeSpeakerText.length) return;
    const t = window.setTimeout(() => {
      setTypedCount((c) => Math.min(activeSpeakerText.length, c + 3));
      blipCounterRef.current += 1;
      if (blipCounterRef.current % 4 === 1) {
        soundFx.voiceBlip(activeRole, activeGender);
      }
    }, 20);
    return () => window.clearTimeout(t);
  }, [typedCount, activeSpeakerText, activeRole, activeGender]);

  // Speak current line aloud when stage changes with locked speakerId so voice NEVER drifts
  useEffect(() => {
    if (!voiceOn) {
      if (stage === 'hero_reply' && chosen) {
        if (stageTimerRef.current !== null) window.clearTimeout(stageTimerRef.current);
        stageTimerRef.current = window.setTimeout(() => {
          setStage('partner_react');
          onSelectChoice(chosen);
        }, 1700);
      }
      return;
    }

    // Prefetch partner's reply while Hero is speaking so transition is seamless
    if (stage === 'hero_reply' && chosen) {
      voiceEngine.prefetch(chosen.partnerReply, {
        speakerId: conversation.speakerName,
        role: conversation.kind === 'friend' ? 'friend' : 'mentor',
        gender: conversation.speakerGender,
        emotion: chosen.partnerVoiceEmotion,
        audioId: chosen.partnerReplyAudioId,
        stageLevel: conversation.stageLevel,
      });
    }

    voiceEngine.speak(activeSpeakerText, {
      speakerId: activeSpeakerName,
      role: activeRole,
      gender: activeGender,
      emotion: activeVoiceEmotion,
      audioId: activeAudioId,
      stageLevel: conversation.stageLevel,
      onEnd: () => {
        if (stage === 'hero_reply' && chosen) {
          if (stageTimerRef.current !== null) window.clearTimeout(stageTimerRef.current);
          stageTimerRef.current = window.setTimeout(() => {
            setStage('partner_react');
            onSelectChoice(chosen);
          }, 260);
        }
      },
    });
  }, [
    activeSpeakerText,
    activeSpeakerName,
    activeAudioId,
    activeRole,
    activeGender,
    activeVoiceEmotion,
    voiceOn,
    stage,
    chosen,
    conversation.speakerName,
    conversation.kind,
    conversation.speakerGender,
    conversation.stageLevel,
    onSelectChoice,
  ]);

  const handlePickChoice = useCallback(
    (choice: EmotionalChoice) => {
      if (stage !== 'opening') return;
      voiceEngine.stopListening();
      setIsListening(false);
      setMicNote('');
      setChosen(choice);
      setStage('hero_reply');
      soundFx.click();
    },
    [stage]
  );

  const handleToggleVoice = () => {
    const next = !voiceOn;
    // Toggle ini hanya untuk modal ini; jangan matikan voiceEngine global (bisa membisukan seluruh game).
    voiceEngine.stopSpeaking();
    setVoiceOn(next);
    if (!next) {
      voiceEngine.stopSpeaking();
    } else {
      voiceEngine.speak(activeSpeakerText, {
        speakerId: activeSpeakerName,
        role: activeRole,
        gender: activeGender,
        emotion: activeVoiceEmotion,
        audioId: activeAudioId,
        stageLevel: conversation.stageLevel,
      });
    }
  };

  const handleReplayVoice = () => {
    if (!voiceOn) {
      voiceEngine.enabled = true;
      setVoiceOn(true);
    }
    voiceEngine.speak(activeSpeakerText, {
      speakerId: activeSpeakerName,
      role: activeRole,
      gender: activeGender,
      emotion: activeVoiceEmotion,
      audioId: activeAudioId,
      stageLevel: conversation.stageLevel,
    });
  };

  const handleToggleMic = () => {
    if (stage !== 'opening') return;
    if (isListening) {
      voiceEngine.stopListening();
      setIsListening(false);
      return;
    }

    setTranscript('');
    setMicNote('Mendengarkan... ucapkan kata kunci emosi (misal: "semangat", "terima kasih", "empati", atau "satu/dua/tiga").');
    const started = voiceEngine.startListening({
      onInterim: (txt) => setTranscript(txt),
      onFinal: (txt) => {
        setTranscript(txt);
        setIsListening(false);
        const matchedIdx = matchSpokenChoiceIndex(txt, conversation.choices);
        if (matchedIdx >= 0) {
          setMicNote(`Cocok dengan pilihan: ${conversation.choices[matchedIdx].label}`);
          handlePickChoice(conversation.choices[matchedIdx]);
        } else {
          setMicNote(
            `Terdengar "${txt}". Coba ucapkan kata seperti "semangat", "empati", "sapaan", atau klik langsung pilihan di bawah.`
          );
        }
      },
      onError: (msg) => {
        setIsListening(false);
        setMicNote(msg);
      },
      onEnd: () => {
        setIsListening(false);
      },
    });
    if (started) {
      setIsListening(true);
    }
  };

  const companionCustom = conversation.companionMeta
    ? {
        ...DEFAULT_CUSTOMIZATION,
        bodyStyle: conversation.companionMeta.bodyStyle,
        skinTone: conversation.companionMeta.skinHex,
        hairColor: conversation.companionMeta.hairHex,
      }
    : null;

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-3 z-40 flex max-h-[calc(100dvh-1.5rem)] justify-center px-3 sm:bottom-8 sm:px-5"
      role="dialog"
      aria-modal="false"
      aria-label={`Percakapan dengan ${conversation.speakerName}`}
    >
      <div className="jrpg-frame pointer-events-auto max-h-[calc(100dvh-2rem)] w-full max-w-4xl overflow-y-auto p-4 text-slate-100 shadow-2xl sm:p-5">
        {/* Header: Speaker Identity, Live Emotion State, Voice Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-400/25 pb-2.5">
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="font-display text-base font-extrabold text-amber-300">
              {activeSpeakerName}
            </span>
            <span className="text-sm text-slate-400">·</span>
            <span className="text-sm text-slate-300">{activeSpeakerRole}</span>
            {stage !== 'hero_reply' && conversation.speakerAttire && (
              <>
                <span className="text-sm text-slate-500">·</span>
                <span className="text-sm font-medium text-emerald-300">
                  Pakaian Adat: {conversation.speakerAttire}
                </span>
              </>
            )}
            <span className="text-sm text-slate-500">·</span>
            <span className="font-mono text-sm text-sky-300">
              {activeGender === 'female' ? 'Suara Perempuan' : 'Suara Laki-Laki'}
            </span>
            <span className="text-sm text-slate-500">·</span>
            <span
              className={`font-mono text-sm font-bold ${
                stage === 'partner_react'
                  ? 'text-emerald-300'
                  : stage === 'hero_reply'
                  ? 'text-sky-300'
                  : 'text-rose-300'
              }`}
            >
              Suasana: {activeEmotionLabel}
            </span>
            <DevVoiceSourceBadge />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleReplayVoice}
              title="Putar ulang suara dialog"
              className="jrpg-btn-steel inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 px-3 py-2 font-mono text-sm font-bold"
            >
              <RotateCcw className="h-4 w-4" />
              <span className="hidden sm:inline">{isSpeaking ? 'Berbicara...' : 'Dengar'}</span>
            </button>

            <button
              type="button"
              onClick={handleToggleVoice}
              title={voiceOn ? 'Matikan suara percakapan' : 'Aktifkan suara percakapan'}
              className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 border px-3 py-2 font-mono text-sm font-bold transition-colors ${
                voiceOn
                  ? 'border-sky-400/50 bg-sky-950/60 text-sky-200 hover:border-sky-300'
                  : 'border-white/15 bg-[#210D5C]/75 text-slate-400 hover:text-white'
              }`}
            >
              {voiceOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              <span>{voiceOn ? 'Suara ON' : 'Suara OFF'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundFx.click();
                voiceEngine.stopSpeaking();
                voiceEngine.stopListening();
                onClose();
              }}
              aria-label="Tutup percakapan"
              className="jrpg-btn-steel flex h-11 w-11 items-center justify-center"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Main Dialogue Row: Expressive Portrait + Spoken Text */}
        <div className="mt-3 flex items-start gap-4">
          <div className="hidden shrink-0 border border-amber-400/45 bg-[#220E5F] sm:block">
            {stage === 'hero_reply' ? (
              <StudentAvatar
                tier={profile.tier}
                customization={profile.customization}
                pose={activeHeroPose}
                size={84}
              />
            ) : conversation.companionMeta && companionCustom ? (
              <StudentAvatar
                tier={conversation.companionMeta.tier}
                customization={companionCustom}
                pose={activePartnerPose}
                size={84}
              />
            ) : (
              <div className="flex h-[84px] w-[84px] items-center justify-center bg-gradient-to-b from-amber-950/80 to-slate-950">
                <Compass className="h-9 w-9 text-amber-300" />
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <p className="min-h-[3.6rem] text-base leading-relaxed text-white sm:text-lg">
              “{activeSpeakerText.slice(0, typedCount)}”
            </p>

            {/* Stage 1: Emotional Choice Buttons + Microphone Voice Reply */}
            {stage === 'opening' && (
              <div className="mt-3 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-300">
                  <span>{conversation.contextHint}</span>
                  <button
                    type="button"
                    onClick={handleToggleMic}
                    className={`inline-flex min-h-[44px] items-center gap-1.5 border px-3.5 py-2 font-mono text-sm font-bold transition-colors whitespace-nowrap ${
                      isListening
                        ? 'border-rose-400 bg-rose-600 text-white'
                        : 'border-amber-400/60 bg-amber-500/18 text-amber-200 hover:bg-amber-500/30'
                    }`}
                  >
                    {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                    <span>{isListening ? 'Matikan Mic' : 'Jawab dengan Suara'}</span>
                  </button>
                </div>

                {isListening && (
                  <div className="flex items-center justify-between gap-2 border border-rose-400 bg-rose-950/90 px-3 py-2 text-sm font-bold text-rose-100">
                    <span className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-rose-400 animate-ping" />
                      Mikrofon Menyala · Silakan berbicara (rekaman tidak disimpan)
                    </span>
                  </div>
                )}

                {(transcript || micNote) && (
                  <div className="border border-sky-400/35 bg-[#240E65]/85 px-3 py-2 text-sm text-sky-200">
                    {transcript && (
                      <div className="font-semibold text-white">Suaramu: “{transcript}”</div>
                    )}
                    {micNote && <div className="text-sky-200/90">{micNote}</div>}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {conversation.choices.map((choice, idx) => (
                    <button
                      key={choice.id}
                      type="button"
                      onClick={() => handlePickChoice(choice)}
                      className="flex min-h-[44px] flex-col items-start justify-between border border-white/18 bg-[#250F67]/82 px-3.5 py-2.5 text-left transition-colors hover:border-amber-400 hover:bg-[#31148A]/92"
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="font-mono text-sm font-bold uppercase tracking-wider text-amber-300">
                          {idx + 1}. {choice.emotionTag}
                        </span>
                        <Heart className="h-4 w-4 shrink-0 text-rose-300" />
                      </div>
                      <span className="mt-1 font-display text-sm font-bold text-white sm:text-base">
                        {choice.label}
                      </span>
                      <span className="mt-1 font-mono text-sm text-emerald-300">
                        {alreadyRewarded ? 'Ikatan & Semangat' : choice.rewardSummary}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Stage 2: Hero Speaking Transition */}
            {stage === 'hero_reply' && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 text-sm text-sky-300">
                <span>Menyampaikan perasaanmu kepada {conversation.speakerName}...</span>
                <button
                  type="button"
                  onClick={() => {
                    if (stageTimerRef.current !== null) window.clearTimeout(stageTimerRef.current);
                    if (chosen) {
                      setStage('partner_react');
                      onSelectChoice(chosen);
                    }
                  }}
                  className="inline-flex min-h-[44px] items-center px-3 font-mono text-sm font-bold text-amber-300 hover:text-amber-200"
                >
                  Lanjut →
                </button>
              </div>
            )}

            {/* Stage 3: Partner Heartfelt Reaction + Reward Confirmation */}
            {stage === 'partner_react' && chosen && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-emerald-400/30 pt-3">
                <div className="flex items-center gap-2 text-sm text-emerald-200">
                  <Sparkles className="h-4 w-4 shrink-0 text-amber-300" />
                  <span>
                    {alreadyRewarded
                      ? `Persahabatanmu dengan ${conversation.speakerName} semakin erat!`
                      : `Bonus Emosional Diterima: ${chosen.rewardSummary}`}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundFx.click();
                    voiceEngine.stopSpeaking();
                    onClose();
                  }}
                  className="jrpg-btn-gold min-h-[44px] px-4 py-2 font-display text-sm font-extrabold uppercase tracking-wider"
                >
                  Lanjut Jelajah
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
