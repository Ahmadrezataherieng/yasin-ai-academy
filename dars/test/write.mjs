// The teacher writes a line: below the small copy, or in the copy itself if the field is there.
export async function write(teacher, type, text) {
  const field = `[data-send="${type}"] input`;
  for (let i = 0; i < 100; i++) {
    for (const place of [teacher.locator(`.do ${field}`), teacher.frameLocator('iframe').locator(field)]) {
      if (!(await place.first().isVisible().catch(() => false))) continue;
      await place.first().fill(text);
      await teacher.waitForTimeout(400); // the copy has told by now what it has
      if (!(await place.first().isVisible())) continue;
      await place.first().press('Enter');
      return;
    }
    await teacher.waitForTimeout(100);
  }
  throw new Error(`no field for ${type}`);
}
