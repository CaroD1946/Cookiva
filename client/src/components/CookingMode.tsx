import { Link } from 'react-router-dom';
import { useState, useEffect, useCallback } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Plus,
  Clock,
  PartyPopper,
} from 'lucide-react';
import { Recipe, getLocalizedRecipe } from '@/lib/data';
import { useT } from '@/lib/i18n';

export function CookingMode({ recipe: rawRecipe }: { recipe: Recipe }) {
  const { t, locale } = useT();
  const recipe = getLocalizedRecipe(rawRecipe, locale);
  const [stepIndex, setStepIndex] = useState(0);
  const currentStep = recipe.steps[stepIndex];
  const totalSteps = recipe.steps.length;

  // Timer state
  const [seconds, setSeconds] = useState(currentStep.duration * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerDone, setTimerDone] = useState(false);
  const [manualTimer, setManualTimer] = useState(false);
  const [finished, setFinished] = useState(false);

  // Synchronize timer on step change
  useEffect(() => {
    setSeconds(currentStep.duration * 60);
    setTimerRunning(false);
    setTimerDone(false);
    setManualTimer(false);
  }, [stepIndex, currentStep.duration]);

  // Timer tick
  useEffect(() => {
    if (!timerRunning) return;

    const interval = setInterval(() => {
      setSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          setTimerDone(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [timerRunning]);

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' && stepIndex < totalSteps - 1) {
        setStepIndex((s) => s + 1);
      } else if (e.key === 'ArrowLeft' && stepIndex > 0) {
        setStepIndex((s) => s - 1);
      } else if (e.key === ' ') {
        e.preventDefault();
        setTimerRunning((r) => !r);
      }
    },
    [stepIndex, totalSteps]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');

  function addOneMinute() {
    setSeconds((s) => s + 60);
    setTimerDone(false);
  }

  function resetTimer() {
    setSeconds(currentStep.duration * 60);
    setTimerRunning(false);
    setTimerDone(false);
  }

  // Completion screen
  if (finished) {
    return (
      <main className="cooking">
        <div className="cook-card" style={{ padding: '64px 32px' }}>
          <div
            style={{
              width: 80,
              height: 80,
              borderRadius: '50%',
              backgroundColor: 'var(--green-soft)',
              color: 'var(--green)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 24px',
            }}
          >
            <PartyPopper size={42} />
          </div>

          <div className="eyebrow" style={{ color: 'var(--green)' }}>
            {t('cookingMode.completedEyebrow')}
          </div>

          <h1
            className="serif"
            style={{ margin: '12px 0 16px', fontSize: 'clamp(32px, 5vw, 48px)' }}
          >
            {t('cookingMode.completedTitle')}
          </h1>

          <p
            className="muted"
            style={{ maxWidth: 480, margin: '0 auto 32px', fontSize: 17, lineHeight: 1.6 }}
          >
            {t('cookingMode.completedDesc', { name: recipe.name })}
          </p>

          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to={`/recipes/${recipe.slug}`} className="btn btn-ghost">
              {t('cookingMode.backToRecipe')}
            </Link>
            <Link to="/recipes" className="btn btn-primary">
              {t('cookingMode.exploreNext')}
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="cooking">
      <div className="cook-card">
        {/* Navigation & Step Header */}
        <div className="split" style={{ marginBottom: 16 }}>
          <Link
            to={`/recipes/${recipe.slug}`}
            className="btn btn-ghost"
            style={{ height: 40, padding: '0 14px', fontSize: 13, gap: 6 }}
          >
            <ArrowLeft size={15} />
            <span>{t('cookingMode.exit')}</span>
          </Link>

          <div style={{ textAlign: 'right' }}>
            <div
              style={{
                fontSize: 12,
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: 'var(--accent)',
              }}
            >
              {t('cookingMode.step', { current: stepIndex + 1, total: totalSteps })}
            </div>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink)' }}>
              {recipe.name}
            </div>
          </div>
        </div>

        {/* Animated Progress Bar */}
        <div className="progress">
          <span style={{ transform: `scaleX(${(stepIndex + 1) / totalSteps})` }} />
        </div>

        {/* Step Image */}
        <img
          className="cook-step-img"
          src={currentStep.image || recipe.image}
          alt={t('cookingMode.step', { current: stepIndex + 1, total: totalSteps })}
        />

        {/* Step Instruction (Kitchen-readable typography) */}
        <div
          style={{
            minHeight: 120,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            margin: '20px 0',
          }}
        >
          <h2
            className="serif"
            style={{
              fontSize: 'clamp(26px, 4.5vw, 42px)',
              lineHeight: 1.25,
              margin: '0 auto',
              maxWidth: 640,
              color: 'var(--ink)',
            }}
          >
            {currentStep.instruction}
          </h2>

          {currentStep.tip && (
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                margin: '16px auto 0',
                padding: '8px 18px',
                backgroundColor: 'var(--paper-warm)',
                borderRadius: 'var(--radius-full)',
                fontSize: 14,
                color: 'var(--green)',
                fontWeight: 500,
              }}
            >
              <Sparkles size={14} />
              <span>{t('cookingMode.chefTip', { tip: currentStep.tip })}</span>
            </div>
          )}
        </div>

        {/* Timer Module (shown only when step requires timing or user opts in) */}
        {currentStep.duration > 0 || manualTimer ? (
        <div
          style={{
            backgroundColor: timerDone ? 'var(--accent-soft)' : 'var(--paper-soft)',
            border: `1px solid ${timerDone ? 'var(--accent-border)' : 'var(--line)'}`,
            borderRadius: 'var(--radius)',
            padding: '20px',
            margin: '24px 0',
            transition: 'all var(--t) var(--ease)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              fontSize: 13,
              fontWeight: 600,
              color: 'var(--muted)',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            <Clock size={14} />
            <span>
              {timerDone ? t('cookingMode.timerComplete') : t('cookingMode.stepCountdown')}
            </span>
          </div>

          <div
            className={`timer ${timerRunning ? 'running' : ''}`}
            style={{
              color: timerDone ? 'var(--accent)' : undefined,
              animation: timerDone ? 'heartPop 0.5s infinite alternate' : undefined,
            }}
          >
            {mm}:{ss}
          </div>

          <div className="toolbar" style={{ justifyContent: 'center', gap: 10 }}>
            <button
              type="button"
              className={`btn ${timerRunning ? 'btn-ghost' : 'btn-primary'}`}
              onClick={() => {
                setTimerRunning(!timerRunning);
                setTimerDone(false);
              }}
              style={{ minWidth: 150, height: 46 }}
            >
              {timerRunning ? (
                <>
                  <Pause size={17} /> <span>{t('cookingMode.pauseTimer')}</span>
                </>
              ) : (
                <>
                  <Play size={17} fill="currentColor" />{' '}
                  <span>
                    {seconds === 0 ? t('cookingMode.restart') : t('cookingMode.startTimer')}
                  </span>
                </>
              )}
            </button>

            <button
              type="button"
              className="btn btn-ghost"
              onClick={addOneMinute}
              style={{ height: 46 }}
              title={t('cookingMode.addMinute')}
            >
              <Plus size={15} /> <span>{t('cookingMode.addMinute')}</span>
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={resetTimer}
              style={{ height: 46, width: 46 }}
              aria-label={t('cookingMode.resetTimer')}
              title={t('cookingMode.resetTimer')}
            >
              <RotateCcw size={16} />
            </button>
          </div>
        </div>
        ) : (
          <div
            style={{
              backgroundColor: 'var(--paper-soft)',
              border: '1px dashed var(--line)',
              borderRadius: 'var(--radius)',
              padding: '14px 18px',
              margin: '20px 0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              flexWrap: 'wrap',
            }}
          >
            <span style={{ fontSize: 13.5, color: 'var(--muted)', fontWeight: 500 }}>
              {locale === 'vi'
                ? 'Bước thao tác trực tiếp — không cần hẹn giờ, làm xong hãy chuyển bước tiếp theo.'
                : 'Active step — no timer required. Continue when ready.'}
            </span>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setManualTimer(true);
                setSeconds(60);
              }}
              style={{ fontSize: 12, padding: '6px 12px', height: 'auto' }}
            >
              <Clock size={13} />
              <span>{locale === 'vi' ? '+ Bật hẹn giờ 1 phút' : '+ Add 1m timer'}</span>
            </button>
          </div>
        )}

        {/* Bottom Floating Step Navigation */}
        <div
          className="split"
          style={{
            marginTop: 28,
            paddingTop: 20,
            borderTop: '1px solid var(--line-light)',
          }}
        >
          <button
            type="button"
            className="btn btn-ghost"
            disabled={stepIndex === 0}
            onClick={() => setStepIndex(stepIndex - 1)}
            style={{ minWidth: 130, height: 48 }}
          >
            <ArrowLeft size={16} />
            <span>{t('cookingMode.previous')}</span>
          </button>

          {/* Step dots */}
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            {recipe.steps.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setStepIndex(i)}
                aria-label={t('cookingMode.jumpToStep', { n: i + 1 })}
                style={{
                  width: i === stepIndex ? 24 : 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor:
                    i === stepIndex
                      ? 'var(--accent)'
                      : i < stepIndex
                      ? 'var(--ink)'
                      : 'var(--line)',
                  padding: 0,
                  transition: 'all 0.3s var(--ease)',
                }}
              />
            ))}
          </div>

          {stepIndex < totalSteps - 1 ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setStepIndex(stepIndex + 1)}
              style={{ minWidth: 130, height: 48 }}
            >
              <span>{t('cookingMode.nextStep')}</span>
              <ArrowRight size={16} />
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setFinished(true)}
              style={{ minWidth: 130, height: 48, backgroundColor: 'var(--green)' }}
            >
              <CheckCircle2 size={16} />
              <span>{t('cookingMode.finishCooking')}</span>
            </button>
          )}
        </div>

        {/* Keyboard hint */}
        <p
          style={{
            textAlign: 'center',
            fontSize: 12,
            color: 'var(--muted)',
            marginTop: 16,
            opacity: 0.7,
          }}
        >
          {t('cookingMode.keyboardHint')}
        </p>
      </div>
    </main>
  );
}
