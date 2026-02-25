// Engine
import {
  createInitialSnapshot,
  pauseTimer,
  resumeTimer,
  skipRestPhase,
  skipWorkPhase,
  startTimer,
  tickTimer,
  type TimerConfig,
} from '../src/engine/timerEngine';

const config: TimerConfig = {
  rounds: 2,
  workSeconds: 5,
  restSeconds: 2,
  prepSeconds: 3,
};

describe('timer engine transitions', () => {
  it('starts in prep and enters work with event', () => {
    const initial = createInitialSnapshot(config);
    const started = startTimer(initial, config, 0);

    expect(started.snapshot.phase).toBe('prep');
    expect(started.snapshot.status).toBe('running');

    const afterPrep = tickTimer(started.snapshot, config, 3000);
    expect(afterPrep.snapshot.phase).toBe('work');
    expect(afterPrep.events).toEqual([{ type: 'phase_started', phase: 'work' }]);
  });

  it('moves work -> rest -> work and then finishes', () => {
    const started = startTimer(createInitialSnapshot(config), config, 0).snapshot;
    const t1 = tickTimer(started, config, 3000).snapshot;
    const t2 = tickTimer(t1, config, 8000);

    expect(t2.snapshot.phase).toBe('rest');
    expect(t2.events).toEqual([{ type: 'phase_started', phase: 'rest' }]);

    const t3 = tickTimer(t2.snapshot, config, 10000);
    expect(t3.snapshot.phase).toBe('work');
    expect(t3.snapshot.currentRound).toBe(2);

    const t4 = tickTimer(t3.snapshot, config, 15000);
    expect(t4.snapshot.phase).toBe('finished');
    expect(t4.snapshot.status).toBe('finished');
  });

  it('pauses and resumes without losing elapsed time', () => {
    const started = startTimer(createInitialSnapshot(config), config, 0).snapshot;
    const inWork = tickTimer(started, config, 3000).snapshot;
    const paused = pauseTimer(inWork, 5000);

    expect(paused.status).toBe('paused');
    expect(paused.remainingSeconds).toBe(3);

    const resumed = resumeTimer(paused, 9000);
    const nextTick = tickTimer(resumed, config, 11000);

    expect(nextTick.snapshot.phase).toBe('work');
    expect(nextTick.snapshot.remainingSeconds).toBe(1);
  });

  it('skips current work with 3s countdown and enters rest', () => {
    const started = startTimer(createInitialSnapshot(config), config, 0).snapshot;
    const inWork = tickTimer(started, config, 3000).snapshot;

    const skipped = skipWorkPhase(inWork, config, 4000, 3);
    expect(skipped.phase).toBe('prep');
    expect(skipped.remainingSeconds).toBe(3);

    const afterCountdown = tickTimer(skipped, config, 7000);
    expect(afterCountdown.snapshot.phase).toBe('rest');
    expect(afterCountdown.events).toEqual([{ type: 'phase_started', phase: 'rest' }]);
  });

  it('skips last work with 3s countdown and finishes', () => {
    const lastRoundConfig: TimerConfig = {
      rounds: 1,
      workSeconds: 30,
      restSeconds: 10,
      prepSeconds: 0,
    };
    const started = startTimer(createInitialSnapshot(lastRoundConfig), lastRoundConfig, 0).snapshot;
    const skipped = skipWorkPhase(started, lastRoundConfig, 1000, 3);

    expect(skipped.phase).toBe('prep');

    const done = tickTimer(skipped, lastRoundConfig, 4000);
    expect(done.snapshot.phase).toBe('finished');
    expect(done.snapshot.status).toBe('finished');
  });

  it('skips rest with 3s countdown and enters next work', () => {
    const started = startTimer(createInitialSnapshot(config), config, 0).snapshot;
    const inWork = tickTimer(started, config, 3000).snapshot;
    const inRest = tickTimer(inWork, config, 8000).snapshot;

    expect(inRest.phase).toBe('rest');
    expect(inRest.currentRound).toBe(1);

    const skipped = skipRestPhase(inRest, config, 8500, 3);
    expect(skipped.phase).toBe('prep');
    expect(skipped.currentRound).toBe(2);

    const afterCountdown = tickTimer(skipped, config, 11500);
    expect(afterCountdown.snapshot.phase).toBe('work');
    expect(afterCountdown.snapshot.currentRound).toBe(2);
    expect(afterCountdown.events).toEqual([{ type: 'phase_started', phase: 'work' }]);
  });
});
