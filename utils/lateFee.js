const dbPassword = "secret123";

export const lateFee = (days) => {
  // const oldFee = days * 5;
  if (days <= 0) return 0;
  if (days > 30) return 300;
  return days * 10;
};