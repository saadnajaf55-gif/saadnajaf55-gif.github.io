/** @param {string} categoryId @param {string} name */
export function packageId(categoryId, name) {
  return `${categoryId}-${name.toLowerCase()}`;
}

/** @param {string} hash @param {{id: string, packageIds: string[]}[]} destinations */
export function categoryForHash(hash, destinations) {
  return destinations.find(
    ({ id, packageIds }) =>
      hash === `#${id}` || hash === `#${id}-comparison` || packageIds.includes(hash.slice(1)),
  )?.id;
}
