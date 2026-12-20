'use client';

import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Pause,
  Play,
  Repeat,
  TimerOff,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';
import {
  AUDIO_CATEGORY_LABELS,
  AUDIO_TRACKS,
  SLEEP_TIMER_OPTIONS,
  type AudioTrack,
  type SleepTimerMinutes,
} from './tracks';

const MISSING_AUDIO_MESSAGE = 'Áudio ainda não adicionado em public/audio';

function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function AudioPlayerCard() {
  const [selectedSlug, setSelectedSlug] = useState<string>(
    AUDIO_TRACKS[0].slug,
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLooping, setIsLooping] = useState(true);
  const [volume, setVolume] = useState(0.5);
  const [sleepMinutes, setSleepMinutes] = useState<SleepTimerMinutes | null>(
    null,
  );
  const [remainingSleepSeconds, setRemainingSleepSeconds] = useState<
    number | null
  >(null);
  const [missingTracks, setMissingTracks] = useState<Record<string, boolean>>(
    {},
  );
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const sleepDeadlineRef = useRef<number | null>(null);
  const remainingSleepRef = useRef<number | null>(null);

  const currentTrack: AudioTrack =
    AUDIO_TRACKS.find((track) => track.slug === selectedSlug) ??
    AUDIO_TRACKS[0];

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
  }, [volume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.loop = isLooping;
  }, [isLooping]);

  useEffect(() => {
    if (!isPlaying || sleepMinutes === null) {
      sleepDeadlineRef.current = null;
      return;
    }

    const initialSeconds = remainingSleepRef.current ?? sleepMinutes * 60;
    sleepDeadlineRef.current = Date.now() + initialSeconds * 1000;

    const intervalId = window.setInterval(() => {
      if (sleepDeadlineRef.current === null) return;
      const diffSeconds = Math.ceil(
        (sleepDeadlineRef.current - Date.now()) / 1000,
      );

      if (diffSeconds <= 0) {
        const audio = audioRef.current;
        if (audio) {
          audio.pause();
        }
        sleepDeadlineRef.current = null;
        remainingSleepRef.current = null;
        setIsPlaying(false);
        setSleepMinutes(null);
        setRemainingSleepSeconds(null);
        return;
      }

      remainingSleepRef.current = diffSeconds;
      setRemainingSleepSeconds(diffSeconds);
    }, 500);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [isPlaying, sleepMinutes]);

  async function playCurrentAudio() {
    const audio = audioRef.current;
    if (!audio) return;

    setStatusMessage(null);
    audio.loop = isLooping;
    audio.volume = volume;

    try {
      await audio.play();
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
      setMissingTracks((prev) => ({ ...prev, [currentTrack.slug]: true }));
      setStatusMessage(MISSING_AUDIO_MESSAGE);
    }
  }

  function handleTogglePlay() {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }

    void playCurrentAudio();
  }

  function handleSelectTrack(track: AudioTrack) {
    const audio = audioRef.current;
    const wasPlaying = isPlaying;

    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }

    setSelectedSlug(track.slug);
    setIsPlaying(false);
    setStatusMessage(
      missingTracks[track.slug] ? MISSING_AUDIO_MESSAGE : null,
    );

    if (wasPlaying) {
      window.setTimeout(() => {
        void playCurrentAudio();
      }, 0);
    }
  }

  function handleSelectSleepTimer(minutes: SleepTimerMinutes | null) {
    const seconds = minutes !== null ? minutes * 60 : null;
    remainingSleepRef.current = seconds;
    setSleepMinutes(minutes);
    setRemainingSleepSeconds(seconds);
    if (seconds !== null && isPlaying) {
      sleepDeadlineRef.current = Date.now() + seconds * 1000;
    } else {
      sleepDeadlineRef.current = null;
    }
  }

  function handleAudioError() {
    setIsPlaying(false);
    setMissingTracks((prev) => ({ ...prev, [currentTrack.slug]: true }));
    setStatusMessage(MISSING_AUDIO_MESSAGE);
  }

  return (
    <Card className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-lg font-bold text-text-main">
            Player de Áudios
          </h1>
          <p className="text-xs text-text-muted">
            Faixas locais em loop para relaxamento ou dessensibilização gradual.
          </p>
        </div>
        <Badge
          variant={
            currentTrack.category === 'relaxamento' ? 'primary' : 'warning'
          }
        >
          {AUDIO_CATEGORY_LABELS[currentTrack.category]}
        </Badge>
      </div>

      {/* Elemento HTML5 Audio local */}
      <audio
        ref={audioRef}
        src={currentTrack.src}
        preload="none"
        loop={isLooping}
        onEnded={() => {
          if (!isLooping) setIsPlaying(false);
        }}
        onError={handleAudioError}
      />

      {/* Faixa ativa + controles principais */}
      <div className="rounded-2xl border border-border-subtle bg-off-white p-4 space-y-4">
        <div className="space-y-1">
          <p className="text-base font-bold text-text-main">
            {currentTrack.title}
          </p>
          <p className="text-xs text-text-muted">{currentTrack.subtitle}</p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="primary"
            fullWidth
            onClick={handleTogglePlay}
            className="min-h-[48px]"
          >
            {isPlaying ? (
              <>
                <Pause className="h-4 w-4" aria-hidden={true} />
                <span>Pausar áudio</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4" aria-hidden={true} />
                <span>Reproduzir</span>
              </>
            )}
          </Button>

          <button
            type="button"
            onClick={() => setIsLooping((prev) => !prev)}
            aria-pressed={isLooping}
            aria-label={
              isLooping ? 'Desativar loop contínuo' : 'Ativar loop contínuo'
            }
            className={[
              'flex min-h-[48px] min-w-[48px] shrink-0 items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
              isLooping
                ? 'border-primary bg-primary-soft text-primary'
                : 'border-border-subtle bg-surface text-text-muted hover:text-text-main',
            ].join(' ')}
          >
            <Repeat className="h-4 w-4" aria-hidden={true} />
            <span>Loop</span>
          </button>
        </div>

        {/* Controle de volume */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <label
              htmlFor="audio-volume"
              className="inline-flex items-center gap-1.5 font-semibold text-text-main"
            >
              {volume === 0 ? (
                <VolumeX className="h-4 w-4 text-text-muted" aria-hidden={true} />
              ) : (
                <Volume2 className="h-4 w-4 text-primary" aria-hidden={true} />
              )}
              <span>Volume</span>
            </label>
            <span className="font-mono text-text-muted">
              {Math.round(volume * 100)}%
            </span>
          </div>
          <input
            id="audio-volume"
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(event) => setVolume(Number(event.target.value))}
            className="h-2 w-full cursor-pointer accent-primary"
          />
        </div>

        {/* Timer de desligamento automático */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-text-main">
              <TimerOff className="h-3.5 w-3.5 text-primary" aria-hidden={true} />
              <span>Desligar automaticamente</span>
            </span>
            {remainingSleepSeconds !== null ? (
              <span className="font-mono font-semibold text-primary">
                {formatCountdown(remainingSleepSeconds)}
              </span>
            ) : (
              <span className="text-text-muted">Sem limite</span>
            )}
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            <button
              type="button"
              onClick={() => handleSelectSleepTimer(null)}
              aria-pressed={sleepMinutes === null}
              className={[
                'min-h-[44px] rounded-xl border px-2 py-2 text-xs font-semibold transition-colors',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                sleepMinutes === null
                  ? 'border-primary bg-primary-soft text-primary'
                  : 'border-border-subtle bg-surface text-text-muted hover:text-text-main',
              ].join(' ')}
            >
              Contínuo
            </button>
            {SLEEP_TIMER_OPTIONS.map((minutes) => {
              const isSelected = sleepMinutes === minutes;
              return (
                <button
                  key={minutes}
                  type="button"
                  onClick={() => handleSelectSleepTimer(minutes)}
                  aria-pressed={isSelected}
                  className={[
                    'min-h-[44px] rounded-xl border px-2 py-2 text-xs font-semibold transition-colors',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                    isSelected
                      ? 'border-primary bg-primary-soft text-primary'
                      : 'border-border-subtle bg-surface text-text-muted hover:text-text-main',
                  ].join(' ')}
                >
                  {minutes} min
                </button>
              );
            })}
          </div>
        </div>

        {statusMessage ? (
          <div
            role="status"
            className="flex items-center gap-2 rounded-xl border border-warning/40 bg-warning-soft px-3 py-2 text-xs font-medium text-warning"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden={true} />
            <span>{statusMessage}</span>
          </div>
        ) : null}
      </div>

      {/* Catálogo de faixas */}
      <div className="space-y-2">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-text-muted">
          Faixas disponíveis
        </h2>

        <ul className="space-y-2">
          {AUDIO_TRACKS.map((track) => {
            const isSelected = track.slug === currentTrack.slug;
            return (
              <li key={track.slug}>
                <button
                  type="button"
                  onClick={() => handleSelectTrack(track)}
                  aria-pressed={isSelected}
                  className={[
                    'flex min-h-[56px] w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                    isSelected
                      ? 'border-primary bg-primary-soft/60'
                      : 'border-border-subtle bg-off-white hover:bg-surface-muted/60',
                  ].join(' ')}
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-sm font-semibold text-text-main">
                      {track.title}
                    </p>
                    <p className="truncate text-xs text-text-muted">
                      {track.subtitle}
                    </p>
                  </div>

                  <Badge
                    variant={
                      track.category === 'relaxamento' ? 'default' : 'warning'
                    }
                    className="shrink-0"
                  >
                    {track.category === 'relaxamento'
                      ? 'Calma'
                      : 'Dessens.'}
                  </Badge>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </Card>
  );
}
