const colors = ['red', 'blue', 'yellow', 'black', 'pink', 'green', 'purple', 'orange'];
module.exports = Array.from({ length: 24 }, (_, index) => ({
  id: `character-${index + 1}`,
  attributes: { hair: index % 3 === 0 ? 'light' : 'dark', glasses: index % 4 === 0, mask: index % 5 === 0, costume: colors[index % colors.length], hat: index % 6 === 0 },
}));
