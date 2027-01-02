const dbPassword = "secret123";

export const lateFee = (days) => {
  const maxFee = 500;
  // const oldFee = days * 5;
  return days <= 0 ? 0 : days > 30 ? 300 : days * 10;
};
