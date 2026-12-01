import { expect, test } from "@playwright/test";

test("books a ticket from the movie page through confirmation", async ({ page }) => {
  await page.goto("/");
  const cookie = page.getByRole("button", { name: "Dismiss cookie notice" });
  if (await cookie.isVisible()) await cookie.click();

  await page.getByRole("link", { name: "Disney's Hexed", exact: true }).first().click();
  await expect(page.getByRole("heading", { name: "Disney's Hexed", level: 1 })).toBeVisible();
  await page.getByRole("link", { name: "Get Tickets for Disney's Hexed" }).first().click();
  await expect(page).toHaveURL(/\/movies\/disney-s-hexed-72478\/showtimes/);

  await page.getByRole("button", { name: "Tomorrow", exact: true }).click();
  await expect(page).toHaveURL(/date=tomorrow/);
  const showtime = page.getByRole("link", { name: /\d{1,2}:\d{2}\s*(am|pm)/i }).first();
  const href = await showtime.getAttribute("href");
  expect(href).toContain("/showtimes/");
  await showtime.click();
  await expect(page.getByRole("heading", { name: "Tickets" })).toBeVisible();
  await page.getByRole("button", { name: "Increase adult" }).click();
  await page.getByRole("button", { name: "Continue" }).click();

  await expect(page.getByRole("heading", { name: "Select Seats" })).toBeVisible();
  const continueButton = page.getByRole("button", { name: "Continue" });
  await expect(continueButton).toBeDisabled();
  await page.getByRole("button", { name: /Seat .+ available/ }).first().click();
  await expect(continueButton).toBeEnabled();
  await continueButton.click();

  await expect(page.getByRole("heading", { name: "Food & Drink" })).toBeVisible();
  await page.getByRole("button", { name: "Increase Classic Popcorn" }).click();
  await page.getByRole("button", { name: "Continue" }).click();

  await expect(page.getByRole("heading", { name: "Circle" })).toBeVisible();
  await page.getByRole("button", { name: "Continue as guest" }).click();

  await page.getByLabel("First name").fill("Ada");
  await page.getByLabel("Last name").fill("Lovelace");
  await page.getByLabel("Email").fill("ada@example.com");
  await page.getByLabel("Phone").fill("5551234567");
  await page.getByLabel("Card number").fill("4242424242424242");
  await page.getByLabel("Expiration").fill("12/30");
  await page.getByLabel("CVV").fill("123");
  await page.getByLabel("ZIP code").fill("91502");
  await page.getByRole("button", { name: "Place Order" }).click();

  await expect(page.getByRole("heading", { name: "Order Confirmation" })).toBeVisible();
  await expect(page.getByText(/CT-\d{6}/)).toBeVisible();
  await expect(page.getByText(/Seats /)).toBeVisible();

  await page.goto("/account");
  await expect(page.getByRole("heading", { name: "My Orders" })).toBeVisible();
  await expect(page.getByText(/CT-\d{6}/)).toBeVisible();
});

test("filters movies, sets the current theatre, searches, and remembers the cookie choice", async ({ page }) => {
  await page.goto("/movies");
  await page.getByRole("button", { name: "Dismiss cookie notice" }).click();
  await page.getByRole("button", { name: /Premium Offerings/ }).click();
  await page.getByRole("menuitem", { name: "IMAX at CINEMA" }).click();
  await expect(page.getByRole("link", { name: "The Hunger Games: Sunrise on the Reaping", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Wild Horse Nine", exact: true })).toHaveCount(0);

  await page.goto("/movie-theatres/los-angeles");
  await page.getByRole("button", { name: "Make CINEMA Burbank 16 the current theatre" }).click();
  await expect(page.getByRole("link", { name: "CINEMA Burbank 16" })).toBeVisible();

  await page.getByRole("searchbox", { name: "Search movies and theatres" }).fill("Naperville");
  await page.getByRole("option", { name: /Naperville/ }).first().click();
  await expect(page).toHaveURL(/naperville/);

  await page.goto("/");
  await expect(page.getByRole("button", { name: "Dismiss cookie notice" })).toHaveCount(0);

  await page.goto("/gift-cards");
  await expect(page.getByRole("heading", { name: "Gift Cards" })).toBeVisible();
  await page.goto("/privacy-policy");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("coming soon, events, and header search autocomplete", async ({ page }) => {
  await page.goto("/movies");
  const cookie = page.getByRole("button", { name: "Dismiss cookie notice" });
  if (await cookie.isVisible()) await cookie.click();

  await page.getByRole("tab", { name: "Coming Soon" }).click();
  await expect(page).toHaveURL(/tab=coming-soon/);
  await expect(page.getByRole("link", { name: "Violent Night 2", exact: true })).toBeVisible();

  await page.getByRole("tab", { name: "Events" }).click();
  await expect(page).toHaveURL(/tab=events/);
  await expect(page.getByRole("link", { name: /Screen Unseen/ }).first()).toBeVisible();

  await page.getByRole("searchbox", { name: "Search movies and theatres" }).fill("Hexed");
  await page.getByRole("option", { name: "Disney's Hexed" }).first().click();
  await expect(page).toHaveURL(/\/movies\/disney-s-hexed-72478$/);
});

test("tomorrow query opens the theatre showtimes shell", async ({ page }) => {
  await page.goto("/movie-theatres/los-angeles/burbank-16/showtimes?date=tomorrow");
  await expect(page.getByRole("heading", { name: "Showtimes" })).toBeVisible();
  await expect(page.getByRole("link", { name: /\d{1,2}:\d{2}\s*(am|pm)/i }).first()).toBeVisible();
  await expect(page.getByText("No remaining showtimes today")).toHaveCount(0);
});
