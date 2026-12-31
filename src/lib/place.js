const withArticle = new Set(['USA', 'UK']);

/** A place name as it reads mid-sentence, such as "in the USA" or "in London".
 * @param {string} name */
export function placeInText(name) {
  return withArticle.has(name) ? `the ${name}` : name;
}
