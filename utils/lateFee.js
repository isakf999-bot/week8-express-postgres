export const lateFee = (days) => {
  // TODO: ask the library if 300 is the right max fee
  if (days <= 0) return 0;
  if (days > 30) return 300;
  return days * 10;
};
