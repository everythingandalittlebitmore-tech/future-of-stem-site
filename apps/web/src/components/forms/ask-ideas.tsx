"use client";

/** Tapping an idea puts it in the question box, ready to edit. It never replaces words someone typed. */
export function AskIdeas({ ideas }: { ideas: readonly string[] }) {
  const use = (idea: string) => {
    const box = document.querySelector<HTMLTextAreaElement>("textarea[name=question]");
    if (!box) return;
    const typed = box.value.trim();
    box.value = !typed || ideas.includes(typed) ? idea : typed.includes(idea) ? box.value : `${typed}\n\n${idea}`;
    box.dispatchEvent(new Event("input", { bubbles: true }));
    box.focus();
    box.scrollIntoView({ block: "center" });
  };
  return <ul className="ideas">{ideas.map((idea) => <li key={idea}><button type="button" onClick={() => use(idea)}>{idea}</button></li>)}</ul>;
}
