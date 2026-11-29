export function generateRandomFutureDate(maxDaysAhead = 365) {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  const maxDate = new Date();
  maxDate.setDate(maxDate.getDate() + maxDaysAhead);

  const randomBetween = (min, max) =>
    Math.floor(Math.random() * (max - min + 1)) + min;

  // Random year
  const year = randomBetween(
    tomorrow.getFullYear(),
    maxDate.getFullYear()
  );

  // Random month
  const minMonth = year === tomorrow.getFullYear()
    ? tomorrow.getMonth() : 0;

  const maxMonth = year === maxDate.getFullYear()
    ? maxDate.getMonth() : 11;

  const month = randomBetween(minMonth, maxMonth);

  // Random day
  const minDay = year === tomorrow.getFullYear()
    && month === tomorrow.getMonth()
    ? tomorrow.getDate() : 1;

  const maxDay = year === maxDate.getFullYear()
    && month === maxDate.getMonth()
    ? maxDate.getDate()
    : new Date(year, month + 1, 0).getDate();

  const day = randomBetween(minDay, maxDay);

  return new Date(year, month, day);
}