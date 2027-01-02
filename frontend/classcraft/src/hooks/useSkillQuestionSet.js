import { useEffect, useState } from "react";
import { supabase } from "../utils/supabase";
import { loadLearningAttempts } from "../utils/learningAttempts";
import { getSkillPracticeQuestions } from "../utils/skillQuestionSelection";

const NO_QUESTIONS =
  "There are no questions available to practice. Return to Skill Development and choose a practice focus with available scenarios.";

// knownAttempts: the learner's attempts when the page already has them (passed by the page
// before, or cached in this browser); then the questions are picked at once, without waiting
// for the server. null: load them from the server first.
export function useSkillQuestionSet(activityKey, questionBank, initialQuestions = null, knownAttempts = null) {
  const hasInitialQuestions = isValidQuestionSet(initialQuestions, questionBank);
  const [questions, setQuestions] = useState(() => {
    if (hasInitialQuestions) return initialQuestions;
    return knownAttempts ? getSkillPracticeQuestions(activityKey, questionBank, knownAttempts) : [];
  });
  // Picked at once from initialQuestions or knownAttempts: nothing to wait for.
  const [ready] = useState(questions.length > 0);
  const [loading, setLoading] = useState(!ready);
  const [error, setError] = useState("");

  useEffect(() => {
    if (ready || isValidQuestionSet(initialQuestions, questionBank)) return undefined;

    let active = true;

    async function loadQuestions() {
      try {
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError) throw new Error(authError.message);
        if (!user) throw new Error("Sign in to load your Skill Development questions.");

        const attempts = await loadLearningAttempts();
        if (active) {
          const selectedQuestions = getSkillPracticeQuestions(
            activityKey,
            questionBank,
            attempts
          );
          if (selectedQuestions.length === 0) throw new Error(NO_QUESTIONS);
          setQuestions(selectedQuestions);
        }
      } catch (loadError) {
        if (active) setError(loadError.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadQuestions();
    return () => {
      active = false;
    };
  }, [activityKey, initialQuestions, questionBank, ready]);

  return { questions, loading, error };
}

function isValidQuestionSet(questions, questionBank) {
  return (
    Array.isArray(questions) &&
    questions.length > 0 &&
    new Set(questions.map((question) => String(question.id))).size === questions.length &&
    questions.every((question) =>
      questionBank.some((bankQuestion) => String(bankQuestion.id) === String(question.id))
    )
  );
}
