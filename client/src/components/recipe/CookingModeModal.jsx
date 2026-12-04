import { useEffect, useState } from 'react';
import useCountdown, { formatClock, playTimerBeep } from '../../hooks/useCountdown';
import getImageUrl from '../../utils/imageUrl';
import { roundQuantity } from '../../store/mealPlanSlice';
import './CookingModeModal.css';

// Chế độ nấu từng bước có hẹn giờ (Người 5 - Phần nâng cao)
export default function CookingModeModal({ isOpen, recipe, servings, onClose }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [checkedIngs, setCheckedIngs] = useState({});
  const [alarmMessage, setAlarmMessage] = useState('');

  const steps = recipe?.steps || [];
  const currentStep = steps[stepIndex];

  const {
    secondsLeft,
    isRunning,
    isFinished,
    start,
    pause,
    reset,
    setDuration,
    addSeconds,
  } = useCountdown(0, {
    onFinish: () => {
      playTimerBeep();
      setAlarmMessage(`⏰ Hết giờ cho Bước ${stepIndex + 1}!`);
    },
  });

  // Khi mở modal hoặc đổi công thức -> quay về bước 1
  useEffect(() => {
    if (!isOpen || !recipe) return;
    setStepIndex(0);
    setCheckedIngs({});
    setAlarmMessage('');
  }, [isOpen, recipe?._id]);

  // Khi chuyển bước -> cập nhật đồng hồ theo step.timer (đơn vị: phút)
  const currentStepTimerMinutes = currentStep?.timer ?? 0;
  useEffect(() => {
    if (!isOpen || !currentStep) return;
    const presetSeconds = Math.max(0, Math.round((Number(currentStepTimerMinutes) || 0) * 60));
    setDuration(presetSeconds);
    setAlarmMessage('');
  }, [isOpen, stepIndex, currentStepTimerMinutes, currentStep, setDuration]);

  if (!isOpen || !recipe) return null;

  const baseServings = Number(recipe.servings) > 0 ? Number(recipe.servings) : 1;
  const ratio = (Number(servings) || baseServings) / baseServings;

  const toggleIngredient = (idx) => {
    setCheckedIngs((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div
      className="cook-backdrop no-print"
      role="dialog"
      aria-modal="true"
      aria-label={`Chế độ nấu từng bước: ${recipe.title}`}
    >
      <div className="cook-modal">
        <div className="cook-modal__head">
          <div>
            <span className="badge">Chế độ nấu từng bước</span>
            <h2 style={{ marginTop: 6, marginBottom: 2 }}>{recipe.title}</h2>
            <p className="text-muted text-small" style={{ marginBottom: 0 }}>
              Đang nấu cho <strong>{servings} khẩu phần</strong> (gốc {baseServings} phần)
            </p>
          </div>
          <button
            type="button"
            className="cook-modal__close"
            aria-label="Đóng chế độ nấu"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        {alarmMessage && (
          <div className="alert alert-error" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>{alarmMessage}</span>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setAlarmMessage('')}
            >
              Tắt thông báo
            </button>
          </div>
        )}

        <div className="cook-layout">
          <div>
            <div className="cook-pills">
              {steps.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  className={`cook-pill ${idx === stepIndex ? 'is-active' : ''}`}
                  onClick={() => setStepIndex(idx)}
                >
                  Bước {idx + 1}
                </button>
              ))}
            </div>

            {currentStep ? (
              <div className="cook-stage">
                <span className="cook-stage__step-num">
                  Bước {stepIndex + 1} / {steps.length}
                  {currentStep.timer > 0 ? ` • Gợi ý ${currentStep.timer} phút` : ''}
                </span>

                {getImageUrl(currentStep.image) && (
                  <img
                    src={getImageUrl(currentStep.image)}
                    alt={`Bước ${stepIndex + 1}`}
                    className="cook-stage__img"
                  />
                )}

                <p className="cook-stage__content">{currentStep.content}</p>

                <div className="cook-timer-box">
                  <div className="cook-timer-top">
                    <div>
                      <span className="text-muted text-small">Đồng hồ hẹn giờ</span>
                      <div
                        className={`cook-timer-clock ${
                          isRunning ? 'is-running' : isFinished ? 'is-finished' : ''
                        }`}
                      >
                        {formatClock(secondsLeft)}
                      </div>
                    </div>

                    <div className="cook-timer-actions">
                      {isRunning ? (
                        <button type="button" className="btn btn-outline btn-sm" onClick={pause}>
                          ⏸ Tạm dừng
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          disabled={secondsLeft === 0}
                          onClick={start}
                        >
                          ▶ Bắt đầu
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn-light btn-sm"
                        onClick={() => {
                          setAlarmMessage('');
                          reset((Number(currentStep.timer) || 0) * 60);
                        }}
                      >
                        ↺ Đặt lại
                      </button>
                    </div>
                  </div>

                  <div className="cook-timer-presets">
                    <button
                      type="button"
                      className="cook-pill"
                      onClick={() => addSeconds(-60)}
                    >
                      −1 phút
                    </button>
                    <button
                      type="button"
                      className="cook-pill"
                      onClick={() => addSeconds(60)}
                    >
                      +1 phút
                    </button>
                    <button
                      type="button"
                      className="cook-pill"
                      onClick={() => addSeconds(180)}
                    >
                      +3 phút
                    </button>
                    <button
                      type="button"
                      className="cook-pill"
                      onClick={() => addSeconds(300)}
                    >
                      +5 phút
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-muted">Công thức này chưa có bước hướng dẫn.</p>
            )}

            <div className="cook-nav">
              <button
                type="button"
                className="btn btn-outline"
                disabled={stepIndex <= 0}
                onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
              >
                ← Bước trước
              </button>

              {stepIndex < steps.length - 1 ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setStepIndex((i) => Math.min(steps.length - 1, i + 1))}
                >
                  Bước tiếp theo →
                </button>
              ) : (
                <button type="button" className="btn btn-success" onClick={onClose}>
                  ✓ Hoàn thành món ăn
                </button>
              )}
            </div>
          </div>

          <aside className="cook-ingredients">
            <h3>Nguyên liệu ({servings} phần)</h3>
            <p className="text-muted text-small">Tích chọn khi đã sơ chế xong:</p>
            <ul>
              {(recipe.ingredients || []).map((ing, idx) => {
                const scaledQty =
                  Number(ing.quantity) > 0
                    ? roundQuantity(Number(ing.quantity) * ratio)
                    : 0;
                const isDone = Boolean(checkedIngs[idx]);
                return (
                  <li key={idx}>
                    <label>
                      <input
                        type="checkbox"
                        checked={isDone}
                        onChange={() => toggleIngredient(idx)}
                      />
                      <span className={isDone ? 'is-done' : ''}>
                        {ing.name}:{' '}
                        <strong>
                          {scaledQty > 0 ? `${scaledQty} ${ing.unit}` : ing.unit || 'vừa đủ'}
                        </strong>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </aside>
        </div>
      </div>
    </div>
  );
}
