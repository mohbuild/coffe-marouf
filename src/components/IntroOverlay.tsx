import React from 'react';

interface IntroOverlayProps {
  introCream: boolean;
  introDone: boolean;
  onSkip: () => void;
}

export const IntroOverlay: React.FC<IntroOverlayProps> = ({
  introCream,
  introDone,
  onSkip,
}) => {
  return (
    <div
      id="intro"
      className={`${introCream ? 'cream' : ''} ${introDone ? 'done' : ''}`}
      aria-hidden={introDone}
    >
      <div className="intro-curtain intro-curtain-r" aria-hidden="true" />
      <div className="intro-curtain intro-curtain-l" aria-hidden="true" />

      <div className="intro-roast" aria-hidden="true">
        <div className="intro-crest">
          <svg viewBox="0 0 120 120" width="100%" height="100%" fill="none">
            <rect
              x="14"
              y="14"
              width="92"
              height="92"
              rx="46"
              stroke="rgba(214, 174, 102, 0.55)"
              strokeWidth="1.5"
            />
            <path d="M36 74L51 44L61 62L71 48L84 74Z" fill="#d6ae66" />
          </svg>
        </div>
        <div className="intro-brand disp">بن معروف</div>
        <div className="intro-sub">دار تحميص القهوة العربية والمختصة · تحميص يومي</div>
        <div className="intro-bar">
          <span className="intro-bar-fill" />
        </div>
      </div>

      <button id="skip" type="button" onClick={onSkip}>
        تخطي المقدمة
      </button>

      <div className="stamp" aria-hidden="true">
        <div className="stamp-mark">
          <svg viewBox="0 0 120 120" width="100%" height="100%" fill="none">
            <circle cx="60" cy="60" r="54" stroke="#1c1917" strokeWidth="2" />
            <path d="M34 76L50 44L61 62L71 48L86 76Z" fill="#1c1917" />
          </svg>
        </div>
        <div className="stamp-word">دار بن معروف</div>
      </div>
    </div>
  );
};
