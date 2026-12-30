// The picker exposes the model name followed by a parenthesized provider label.
const names = ['azure', 'bedrock', 'githubcopilot', 'openrouter', 'openai', 'anthropic', 'google', 'gemini', 'xai', 'mistral', 'deepseek', 'ollama', 'groq'];
const selector = '[data-composer-footer] [data-providers-name]';
const mark = 'data-daniel-provider';

export function watchProviders() {
 const refresh = () => {
  const active = new Set<Element>();
  for (const model of document.querySelectorAll(selector)) {
   const label = model.nextElementSibling?.textContent?.trim();
   const parent = model.parentElement;
   if (!parent || !label?.startsWith('(')) continue;
   const key = label.toLowerCase().replace(/[^a-z0-9]/g, '');
   const provider = names.find(name => key.includes(name));
   if (!provider) continue;
   active.add(parent);
   if (parent.getAttribute(mark) !== provider) parent.setAttribute(mark, provider);
  }
  for (const el of document.querySelectorAll(`[${mark}]`)) if (!active.has(el)) el.removeAttribute(mark);
 };
 const observer = new MutationObserver(records => {
  for (const r of records) {
   const el = r.target instanceof Element ? r.target : r.target.parentElement;
   if (el?.closest('[data-composer-footer]') || Array.from(r.addedNodes).some(n => n instanceof Element && (n.matches('[data-composer-footer]') || n.querySelector('[data-composer-footer]')))) {
    refresh();
    return;
   }
  }
 });
 observer.observe(document.body, {subtree:true, childList:true, characterData:true});
 refresh();
 return () => {
  observer.disconnect();
  for (const el of document.querySelectorAll(`[${mark}]`)) el.removeAttribute(mark);
 };
}
