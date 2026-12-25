/** The big providers, spelled the ways thumbs spell them. */
const providers: Record<string, RegExp> = {
  "gmail.com": /^(g(mial|amil|mai|mal|nail|mil|maill|mali|imail|email|mail)\.(com|co|con|cm|om|cmo|comm|net))$/,
  "yahoo.com": /^(y(aho|ahooo|hoo|ahho|haoo|ahoo)\.(com|co|con|cm|cmo|comm))$/,
  "hotmail.com": /^(hot(mial|mal|mai|mil|amil|mail)\.(com|co|con|cm|cmo|comm))$/,
  "outlook.com": /^(out(lok|loook|look|loo|llok)\.(com|co|con|cm|cmo|comm))$/,
  "icloud.com": /^(i(clod|cloud|cluod|coud|cloude)\.(com|co|con|cm|cmo|comm))$/,
};
const endings: [RegExp, string][] = [[/\.(con|cmo|vom|xom|comm)$/, ".com"], [/\.(eud|edi|edy|deu|eduu)$/, ".edu"], [/\.(ogr|orgg|rog|prg)$/, ".org"]];

/** "sam@gmial.com" gives "sam@gmail.com". Anything that looks fine gives "". */
export function emailTypo(value: string): string {
  const [name, domain, ...rest] = value.trim().split("@");
  if (!name || !domain || rest.length) return "";
  const typed = domain.toLowerCase();
  const provider = Object.entries(providers).find(([, pattern]) => pattern.test(typed))?.[0];
  const fixed = provider ?? endings.reduce((text, [pattern, ending]) => text.replace(pattern, ending), typed);
  return fixed === typed ? "" : `${name}@${fixed}`;
}
