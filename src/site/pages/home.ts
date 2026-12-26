import {
  renderFaqSection,
  renderFilmSection,
  renderMomentsSection,
  renderOpeningSection,
  renderQuoteSection,
  renderStudioSection,
} from "../sections";

export function renderHomePage(options: {
  workerUrl: string;
  targetQuestionId?: string;
}): string {
  return [
    renderStudioSection(),
    renderFilmSection(),
    renderOpeningSection(options.workerUrl),
    renderMomentsSection(),
    renderQuoteSection(),
    renderFaqSection(options.targetQuestionId),
  ].join("\n");
}
