const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  await page.goto('https://pokosho.com/a/recaptcha/v2.html',
    {'timeout': 10000, 'waitUntil':'load'}
  );
  await new Promise((resolve) => setTimeout(resolve, 1000));

  const selector = ".g-recaptcha";
  const recaptchaPosition = await page.evaluate((selector) => {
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
  await page.mouse.move(recaptchaPosition.x + margin, recaptchaPosition.y + margin, { steps: 1 });
  await page.mouse.click(recaptchaPosition.x + margin, recaptchaPosition.y + margin);

  await new Promise((resolve) => setTimeout(resolve, 1000));
  await Promise.all([
    page.waitForNavigation({'timeout': 10000, 'waitUntil':'load'}),
    // 画像認証が出るとボタンが覆われ、page.click()は例外になる。未認証のまま送信してサーバー側の判定を見たいのでDOM経由で押す。
    page.$eval('#submit', (el) => el.click()),
  ]);
  const json = await page.content();
  console.log(json);
  await browser.close();
})();
