import React from 'react';
import { STEPS } from '../data';
import { STORM_SEEDS } from '../lib/motion';

interface InsideSectionProps {
  stepIdx: number;
  insideRef: React.RefObject<HTMLElement | null>;
  inFrontRef: React.RefObject<HTMLDivElement | null>;
  inFrameBackRef: React.RefObject<HTMLDivElement | null>;
  inFrameFrontRef: React.RefObject<HTMLDivElement | null>;
  inDarkRef: React.RefObject<HTMLDivElement | null>;
  inDialRef: React.RefObject<HTMLDivElement | null>;
  inProgressFillRef: React.RefObject<HTMLDivElement | null>;
  inNumBadgeRef: React.RefObject<HTMLDivElement | null>;
  inNumSwapRef: React.RefObject<HTMLSpanElement | null>;
  inBarRef: React.RefObject<HTMLDivElement | null>;
  inHeadRef: React.RefObject<HTMLHeadingElement | null>;
  inHeadSwapRef: React.RefObject<HTMLSpanElement | null>;
  inCapRef: React.RefObject<HTMLParagraphElement | null>;
  inCapSwapRef: React.RefObject<HTMLSpanElement | null>;
  stormRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
  onSelectStep: (idx: number) => void;
}

export const InsideSection: React.FC<InsideSectionProps> = ({
  stepIdx,
  insideRef,
  inFrontRef,
  inFrameBackRef,
  inFrameFrontRef,
  inDarkRef,
  inDialRef,
  inProgressFillRef,
  inNumBadgeRef,
  inNumSwapRef,
  inBarRef,
  inHeadRef,
  inHeadSwapRef,
  inCapRef,
  inCapSwapRef,
  stormRefs,
  onSelectStep,
}) => {
  const currentStep = STEPS[stepIdx];

  return (
    <>
      <section id="inside" ref={insideRef}>
        <div className="pin">
          <div className="in-scrim" aria-hidden="true" />
          <div ref={inDarkRef} className="in-dark" />

          <div ref={inFrameBackRef} className="in-frame">
            <div ref={inDialRef} className="in-dial" aria-hidden="true">
              <svg viewBox="0 0 540 540" width="100%" height="100%" fill="none">
                <circle cx="270" cy="270" r="256" stroke="rgba(214,174,102,0.5)" strokeWidth="1.2" strokeDasharray="3 11" />
                <circle cx="270" cy="270" r="214" stroke="rgba(251,247,242,0.34)" strokeWidth="1" />
                <path d="M270 14v20M270 506v20M14 270h20M506 270h20" stroke="rgba(214,174,102,0.7)" strokeWidth="1.6" />
              </svg>
            </div>

            <div id="inBar" ref={inBarRef} />
          </div>
        </div>
      </section>

      <div id="inFront" ref={inFrontRef}>
        {STORM_SEEDS.map((_, idx) => (
          <div
            key={idx}
            ref={(el) => {
              stormRefs.current[idx] = el;
            }}
            className="storm-bit spr"
            style={{ opacity: 0 }}
          />
        ))}

        <div ref={inFrameFrontRef} className="in-frame">
          <div className="in-editorial">
            <div className="in-chapters-wrap">
              <div className="in-chapters" role="tablist" aria-label="مراحل التحضير">
                {STEPS.map((step, idx) => (
                  <button
                    key={step.num}
                    type="button"
                    role="tab"
                    aria-selected={stepIdx === idx}
                    className={`in-chapter-tab ${stepIdx === idx ? 'active' : ''}`}
                    onClick={() => onSelectStep(idx)}
                  >
                    <span className="in-chapter-num">{step.num}</span>
                    <span>{step.shortLabel}</span>
                  </button>
                ))}
              </div>
              <div className="in-progress-rail" aria-hidden="true">
                <div ref={inProgressFillRef} className="in-progress-fill" />
              </div>
            </div>

            <div ref={inNumBadgeRef} className="in-num-badge" aria-hidden="true">
              <span className="in-num num-disp">
                <span ref={inNumSwapRef} className="in-swap">
                  01
                </span>
              </span>
              <span className="in-num-label">المرحلة · من أصل ٤ مراحل</span>
            </div>

            <h2 ref={inHeadRef} className="in-head disp">
              <span ref={inHeadSwapRef} className="in-swap" />
            </h2>

            <p ref={inCapRef} className="in-cap">
              <span ref={inCapSwapRef} className="in-swap" />
            </p>

            <div className="in-spec-ledger">
              <h3 className="in-spec-title">{currentStep.specTitle}</h3>
              <div className="in-spec-list">
                {currentStep.specs.map(([label, val]) => (
                  <div key={label} className="in-spec-row">
                    <span className="in-spec-k">{label}</span>
                    <span className="in-spec-v">{val}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
