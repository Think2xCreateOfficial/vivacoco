import { FAQ_CONTENT, FAQ_ITEMS } from "../content";
import { escapeAttr, escapeHtml, renderRichHeading } from "../escape";

export function renderFaqSection(targetQuestionId?: string): string {
  const items = FAQ_ITEMS.map((item) => {
    const isOpen =
      targetQuestionId ? targetQuestionId === item.id : Boolean(item.defaultOpen);
    return `<details id="${escapeAttr(item.id)}"${isOpen ? " open" : ""} data-faq-id="${escapeAttr(item.id)}"><summary><span>${escapeHtml(item.question)}</span></summary><p>${escapeHtml(item.answer)}</p><a class="faq-direct" href="/faq#${escapeAttr(item.id)}">Direct link</a></details>`;
  }).join("");

  return `<section id="faq" class="home-faq" aria-labelledby="questions">
 <div class="home-faq-inner">
  <span class="eyebrow">Answers</span>
  <h2 id="questions" tabindex="-1">${renderRichHeading(FAQ_CONTENT.heading)}</h2>
  <div class="faq-list">${items}</div>
 </div>
</section>`;
}
