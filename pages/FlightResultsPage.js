export class FlightResultsPage {
    constructor(page) {
        this.page = page;

        this.resultsCount = page.locator('.flr-title');
        this.routeSummary = page.locator('.flr-sub');

        this.tripTypeLabel = page
            .getByRole('region', { name: 'Modify Search' })
            .getByText('One Way', { exact: true });

        this.travelersCount = page
            .getByRole('region', { name: 'Modify Search' })
            .getByText('Travelers', { exact: true })
            .locator('..')
            .locator('dd');
    }
}