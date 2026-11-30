import React from 'react';

interface StepRailProps {
  currentStep: number;
  totalSteps: number;
}

export const StepRail: React.FC<StepRailProps> = ({ currentStep, totalSteps }) => {
  const steps = Array.from({ length: totalSteps }, (_, i) => i + 1);

  return (
    <div
      style={{
        width: 64,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        paddingTop: 18,
      }}
    >
      {steps.map((step, idx) => {
        const isCompleted = step < currentStep;
        const isCurrent = step === currentStep;

        return (
          <React.Fragment key={step}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 20,
                fontWeight: 800,
                backgroundColor: isCompleted
                  ? '#22C55E'
                  : isCurrent
                    ? '#22D3EE'
                    : '#161C27',
                color: isCompleted || isCurrent ? '#06121E' : '#64748B',
                border: isCurrent
                  ? '3px solid rgba(34, 211, 238, 0.45)'
                  : '1.5px solid rgba(255, 255, 255, 0.12)',
                boxShadow: isCurrent ? '0 0 22px rgba(34, 211, 238, 0.45)' : 'none',
              }}
            >
              {isCompleted ? '✓' : step}
            </div>
            {idx < steps.length - 1 ? (
              <div
                style={{
                  width: 3,
                  height: 76,
                  backgroundColor: isCompleted ? '#22C55E' : 'rgba(255, 255, 255, 0.12)',
                }}
              />
            ) : null}
          </React.Fragment>
        );
      })}
    </div>
  );
};
