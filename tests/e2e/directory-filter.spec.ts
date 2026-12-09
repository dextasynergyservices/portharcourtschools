import { expect, test } from "@playwright/test";

test.describe("Schools Directory & Filter Critical Flow", () => {
  test("renders schools directory, displays school cards, and navigates to profile", async ({
    page,
  }) => {
    test.setTimeout(60000);

    await page.goto("/schools");

    // Check directory header
    await expect(page).toHaveTitle(/Schools Directory/i);
    await expect(
      page.getByRole("heading", { level: 1, name: /Schools Directory/i }),
    ).toBeVisible();

    // Verify school cards are rendered by checking view profile buttons
    const viewProfileButtons = page.getByRole("link", {
      name: /View School Profile/i,
    });
    await expect(viewProfileButtons.first()).toBeVisible();

    // Click first school profile link
    await viewProfileButtons.first().click();

    // Verify navigation to school profile page
    await expect(page).toHaveURL(/.*\/schools\/.+/, { timeout: 30000 });
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible({
      timeout: 30000,
    });
  });

  test("filters schools interactively via search query", async ({
    page,
    isMobile,
  }) => {
    test.setTimeout(60000);

    await page.goto("/schools?category=private");
    if (isMobile) await page.getByRole("button", { name: /^Filters/ }).click();
    const input = page.getByRole("textbox", { name: "Search Schools" });
    await input.fill("  unlikely-school-search-example  ");
    // Pause past the previous debounce interval to catch implicit submissions.
    await page.waitForTimeout(600);
    expect(new URL(page.url()).searchParams.has("q")).toBe(false);

    if (isMobile) {
      await page.getByRole("button", { name: /Apply Filters/ }).click();
    } else {
      await input.press("Enter");
    }
    await expect(page).toHaveURL(/q=unlikely-school-search-example/);
    await expect(page.getByText("No schools match your search")).toBeVisible();

    await page.reload();
    if (isMobile) await page.getByRole("button", { name: /^Filters/ }).click();
    await expect(input).toHaveValue("unlikely-school-search-example");
    await input.fill("second-search");
    await page
      .getByRole("search")
      .filter({ has: input })
      .getByRole("button", { name: "Search", exact: true })
      .click();
    await expect(page).toHaveURL(/q=second-search/);
    await page.getByRole("button", { name: "Clear search query" }).click();
    await expect(page).not.toHaveURL(/[?&]q=/);
    expect(new URL(page.url()).searchParams.get("category")).toBe("private");
  });
});
