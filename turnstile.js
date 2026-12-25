const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({headless: false});
  const page = await browser.newPage();
  await page.goto('https://pokosho.com/a/turnstile/',
    {'timeout': 10000, 'waitUntil':'load'}
  );
  await new Promise((resolve) => setTimeout(resolve, 10000));

  const selector = ".cf-turnstile";
  const turnstilePosition = await page.evaluate((selector) => {
    var el = document.querySelector(selector);
    var rect = el.getBoundingClientRect();
    return {
        height: rect.height,
        width: rect.width,
        x: rect.left,
        y: rect.top
    };
  }, selector);
  const margin = 30;
  await page.mouse.move(turnstilePosition.x + margin, turnstilePosition.y + margin, { steps: 1 });
  await page.mouse.click(turnstilePosition.x + margin, turnstilePosition.y + margin);

  await new Promise((resolve) => setTimeout(resolve, 5000));
  await Promise.all([
    page.waitForNavigation({'timeout': 10000, 'waitUntil':'load'}),
    page.click('#submit'),
  ]);
  const json = await page.content();
  console.log(json);
  await browser.close();
})();
