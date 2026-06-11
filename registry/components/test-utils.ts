export const helper = {
  formatCount(n: number) {
    return n === 0 ? 'zero' : n > 100 ? 'lots' : String(n);
  },
};
