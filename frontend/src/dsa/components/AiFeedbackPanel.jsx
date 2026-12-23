import React, { useState } from "react";

// AI mentor feedback after submit: complexity, optimal approach,
// and the optimal solution code behind a button (so the user can
// try improving first before seeing the code).
const AiFeedbackPanel = ({ feedback, isLoading }) => {
  const [showCode, setShowCode] = useState(false);

  if (isLoading) {
    return (
      <div className="border-t border-border p-4 text-sm text-muted">
        AI is reviewing your solution...
      </div>
    );
  }
  if (!feedback) return null;

  if (!feedback.available) {
    return (
      <div className="border-t border-border p-4 text-sm text-muted">
        {feedback.message}
      </div>
    );
  }

  return (
    <div className="border-t border-border p-4">
      <p className="m-0 pb-2 text-[11px] font-semibold uppercase tracking-wide text-muted">
        AI Feedback
      </p>

      {feedback.isOptimal ? (
        <p className="verdict-accepted m-0 font-semibold">Optimal solution ✓</p>
      ) : (
        <p className="difficulty-medium m-0 font-semibold">
          Correct, but not optimal yet
        </p>
      )}

      <p className="mt-2 text-sm text-[#d4d4d4]">
        Your complexity: {feedback.userComplexity}
        <br />
        Optimal complexity: {feedback.optimalComplexity}
      </p>
      <p className="mt-2 text-sm leading-6 text-[#d4d4d4]">{feedback.approach}</p>

      {!feedback.isOptimal && feedback.optimalCode && (
        <>
          <button
            onClick={() => setShowCode(!showCode)}
            className="btnNormal btn-outline mt-3 !w-fit px-4 py-2 text-sm"
          >
            {showCode ? "Hide Optimal Solution" : "Show Optimal Solution"}
          </button>
          {showCode && <div className="dsa-block mt-3">{feedback.optimalCode}</div>}
        </>
      )}
    </div>
  );
};

export default AiFeedbackPanel;
