import { test, expect } from '@playwright/test';
import { FlightsPage } from '../pages/FlightsPage.js';
import flightData from '../test-data/flightData.json' with { type: 'json' };
import { generateRandomFutureDate } from '../utils/dateUtils.js';
import { FlightResultsPage } from '../pages/FlightResultsPage.js';

test('should search one-way flights and display matching results', async ({ page }) => {
  const flightsPage = new FlightsPage(page);

  await flightsPage.goto();
  await flightsPage.acceptConsent();

  await flightsPage.selectOrigin(
    flightData.origin.city,
    flightData.origin.airport
  );

  await expect(flightsPage.originTrigger)
    .toContainText(flightData.origin.expected);

  await flightsPage.selectDestination(
    flightData.destination.city,
    flightData.destination.airport
  );

  await expect(flightsPage.destinationTrigger)
    .toContainText(flightData.destination.expected);

  const fixedDate = process.env.DEPARTURE_DATE;

  const departureDate = fixedDate
    ? new Date(`${fixedDate}T12:00:00`)
    : generateRandomFutureDate(365);

  if (Number.isNaN(departureDate.getTime())) {
    throw new Error('Invalid DEPARTURE_DATE. Use YYYY-MM-DD.');
  }

  test.info().annotations.push({
    type: 'departureDate',
    description: departureDate.toDateString()
  });

  await flightsPage.selectDepartureDate(departureDate);

  const expectedDate = departureDate.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric'
  });

  await expect(flightsPage.departureDateInput)
    .toHaveValue(expectedDate);

  await expect(flightsPage.oneWayButton)
    .toHaveAttribute('aria-pressed', 'true');

  await flightsPage.selectPassengers(flightData.passengers.adults);

  const adults = flightData.passengers.adults;
  const expectedPassengers = `${adults} ${adults === 1 ? 'Passenger' : 'Passengers'}`;

  await expect(
    page.getByText(expectedPassengers, { exact: true })
  ).toBeVisible();

  await flightsPage.searchFlights();

  const originCode = flightData.origin.iata;
  const destinationCode = flightData.destination.iata;

  await expect(page).toHaveURL(url =>
    url.pathname.startsWith(
      `/flights/${originCode.toLowerCase()}/${destinationCode.toLowerCase()}/oneway/`
    )
  );

  const resultsPage = new FlightResultsPage(page);

  await expect(resultsPage.routeSummary)
    .toContainText(`${originCode} → ${destinationCode}`);

  await expect(resultsPage.resultsCount)
    .toHaveText(/^[1-9]\d* Flights?$/);

  await expect(resultsPage.routeSummary)
    .toContainText('BEG → VIE');

  const expectedResultsDate = `${departureDate.getDate()} ${departureDate.toLocaleDateString('en-US', {
    month: 'short'
  })}`;

  await expect(resultsPage.routeSummary)
    .toContainText(expectedResultsDate);

  await expect(resultsPage.tripTypeLabel)
    .toContainText('One Way');

  await expect(resultsPage.travelersCount)
    .toContainText(
      new RegExp(`^${flightData.passengers.adults}\\s*·`)
    );
});