type WheelVoice = {
  oscillator?: OscillatorNode;
  gain?: GainNode;
};

/**
 * A quiet, synthesized UI effect, not music. Call start synchronously from the
 * accepted spin/replay click; the wheel owns tick timing (no internal timers).
 * stop silences every voice but keeps the context reusable; dispose closes it.
 */
export function createYaldaWheelSound(onUnavailable: () => void) {
  let context: AudioContext | undefined;
  let active = false;
  let finished = false;
  let disposed = false;
  let generation = 0;
  let unavailableReported = false;
  const voices = new Set<WheelVoice>();

  function releaseVoice(voice: WheelVoice, stop = true) {
    voices.delete(voice);
    if (voice.oscillator) {
      voice.oscillator.onended = null;
      if (stop) {
        try {
          voice.oscillator.stop();
        } catch {
          // A voice may already have ended, or never have started.
        }
      }
      try {
        voice.oscillator.disconnect();
      } catch {
        // Cleanup must remain safe even with an interrupted audio device.
      }
    }
    if (voice.gain) {
      try {
        voice.gain.gain.cancelScheduledValues(0);
        voice.gain.gain.value = 0;
      } catch {
        // Disconnect below is the immediate silence boundary.
      }
      try {
        voice.gain.disconnect();
      } catch {
        // Already disconnected.
      }
    }
  }

  function silenceVoices() {
    Array.from(voices).forEach(voice => releaseVoice(voice));
  }

  function unavailable(session: number) {
    if (disposed || !active || session !== generation || unavailableReported)
      return;
    unavailableReported = true;
    active = false;
    silenceVoices();
    try {
      onUnavailable();
    } catch {
      // A UI notification must never make a wheel click throw.
    }
  }

  function playVoice(
    audio: AudioContext,
    session: number,
    type: OscillatorType,
    frequency: number,
    endFrequency: number,
    peak: number,
    attack: number,
    duration: number
  ) {
    const voice: WheelVoice = {};
    voices.add(voice);
    try {
      const now = audio.currentTime;
      const oscillator = (voice.oscillator = audio.createOscillator());
      const gain = (voice.gain = audio.createGain());
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, now);
      if (endFrequency !== frequency)
        oscillator.frequency.linearRampToValueAtTime(
          endFrequency,
          now + duration
        );
      // Zero at both ends avoids hard edges; peaks intentionally stay tiny.
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(peak, now + attack);
      gain.gain.linearRampToValueAtTime(0, now + duration);
      oscillator.connect(gain);
      gain.connect(audio.destination);
      oscillator.onended = () => releaseVoice(voice, false);
      oscillator.start(now);
      // This is the audio timeline, not an autonomous JS timer or tick loop.
      oscillator.stop(now + duration);
    } catch {
      releaseVoice(voice);
      unavailable(session);
    }
  }

  return {
    start(): void {
      if (disposed) return;
      const session = ++generation;
      active = true;
      finished = false;
      unavailableReported = false;
      silenceVoices();
      try {
        if (!context || context.state === "closed") {
          const scope = globalThis as typeof globalThis & {
            webkitAudioContext?: typeof AudioContext;
          };
          const Audio = scope.AudioContext ?? scope.webkitAudioContext;
          if (!Audio) {
            unavailable(session);
            return;
          }
          context = new Audio();
        }
        const audio = context;
        if (audio.state !== "running") {
          // Invoke resume inside the user gesture; consume all rejections.
          void Promise.resolve(audio.resume()).then(
            () => {
              if (!disposed && active && !finished && session === generation) {
                try {
                  if (audio.state !== "running") unavailable(session);
                } catch {
                  unavailable(session);
                }
              }
            },
            () => unavailable(session)
          );
        }
      } catch {
        unavailable(session);
      }
    },

    tick(): void {
      if (disposed || !active || finished) return;
      try {
        if (context?.state === "running")
          playVoice(
            context,
            generation,
            "triangle",
            420,
            170,
            0.012,
            0.003,
            0.03
          );
      } catch {
        unavailable(generation);
      }
    },

    finish(): void {
      if (disposed || !active || finished) return;
      finished = true;
      const session = ++generation; // Invalidate any pending resume.
      silenceVoices(); // Only the final tiny chime is allowed to decay.
      try {
        if (context?.state === "running")
          playVoice(context, session, "sine", 660, 660, 0.01, 0.01, 0.22);
      } catch {
        unavailable(session);
      }
      if (session === generation) active = false;
    },

    stop(): void {
      if (disposed) return;
      active = false;
      finished = true;
      ++generation;
      silenceVoices();
    },

    dispose(): void {
      if (disposed) return;
      disposed = true;
      active = false;
      finished = true;
      ++generation;
      silenceVoices();
      const audio = context;
      context = undefined;
      if (audio) {
        try {
          void Promise.resolve(audio.close()).catch(() => {});
        } catch {
          // Missing/throwing close is harmless; voices are already silent.
        }
      }
    },
  };
}
