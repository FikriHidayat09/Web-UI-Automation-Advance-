import { Builder, By, until } from 'selenium-webdriver';
import assert from 'assert';
import chrome from 'selenium-webdriver/chrome.js';
import fs from 'fs';
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";
import page_login from '../../pages/page_login.js';

describe('SauceDemo Test with POM & Visual Testing', function () {
    let driver;

    beforeEach(async function() {
        if (this.currentTest.state === 'failed') {
            let ss_full = await driver.takeScreenshot();
            fs.writeFileSync("ss failed: " + this.currentTest.title + ".png", Buffer.from(ss_full, "base64"));
        }
    });

    it('Visit SauceDemo dan cek page title', async function () {
        let options = new chrome.Options();
        driver = await new Builder().forBrowser('chrome').build();

        // driver = await new Builder().forBrowser('chrome').build();

        await driver.get('https://www.saucedemo.com');
        const title = await driver.getTitle();

        assert.strictEqual(title, 'Swag Labs');

        let inputUsername = await driver.findElement(By.css('[data-test="username"]'))
        let inputUsernamePOM = await driver.findElement(page_login.inputUsername)

        let inputPassword = await driver.findElement(By.xpath('//*[@data-test="password"]'))
        let buttonLogin = await driver.findElement(By.className('submit-button btn_action'))
        await inputUsernamePOM.sendKeys('standard_user')
        await inputPassword.sendKeys('secret_sauce')
        await buttonLogin.click()
        
        let buttonCart = await driver.wait(
            until.elementLocated(By.xpath('//*[@data-test="shopping-cart-link"]')), 
            3000
        );
        await driver.wait(until.elementIsVisible(buttonCart), 5000, 'Shopping cart harus tampil');
        
        await buttonCart.isDisplayed()

        let textAppLogo = await driver.findElement(By.className('app_logo'))
        let logotext = await textAppLogo.getText()
        assert.strictEqual(logotext, 'Swag Labs')

        await driver.sleep(1700)
        await driver.quit();
    });

    it('Visit SauceDemo dan cek page title & Full screenshot dan partial screenshot.', async function () {
        let options = new chrome.Options();
        options.addArguments("--headless");

        driver = await new Builder().forBrowser('firefox').setChromeOptions(options).build();

        // driver = await new Builder().forBrowser('chrome').build();

        await driver.get('https://www.saucedemo.com');
        const title = await driver.getTitle();

        // full screenshot
        let ss_full = await driver.takeScreenshot();
        fs.writeFileSync("full_screenshot.png", Buffer.from(ss_full, "base64"));

        // partial screenshot
        let inputUsernamePOM = await driver.findElement(page_login.inputUsername)
        let ss_inputusername = await inputUsernamePOM.takeScreenshot();
        fs.writeFileSync("inputusername.png", Buffer.from(ss_inputusername, "base64"));

        driver.quit();
    })

    it('Cek Visual halaman login', async function () {
    driver = await new Builder().forBrowser('chrome').build();

    await driver.manage().window().setRect({ width: 1366, height: 768 });

    await driver.get('https://www.saucedemo.com');

    const title = await driver.getTitle();
    assert.strictEqual(title, 'Swag Labs');

    let screenshot = await driver.takeScreenshot();
    let imgBuffer = Buffer.from(screenshot, "base64");
    fs.writeFileSync("current.png", imgBuffer);

    if (!fs.existsSync("baseline.png")) {
        fs.copyFileSync("current.png", "baseline.png");
        console.log("Baseline image saved.");
    }

    let img1 = PNG.sync.read(fs.readFileSync("baseline.png"));
    let img2 = PNG.sync.read(fs.readFileSync("current.png"));

    if (img1.width !== img2.width || img1.height !== img2.height) {
        throw new Error(`Image sizes do not match. 
            Baseline: ${img1.width}x${img1.height}, 
            Current: ${img2.width}x${img2.height}`);
    }

    let { width, height } = img1;
    let diff = new PNG({ width, height });

    let numDiffPixels = pixelmatch(
        img1.data, img2.data, diff.data, width, height,
        { threshold: 0.1 }
    );

    fs.writeFileSync("diff.png", PNG.sync.write(diff));

    if (numDiffPixels > 0) {
        console.log(`Visual differences found! Pixels different: ${numDiffPixels}`);
    } else {
        console.log("No visual differences found.");
    }

    driver.quit();
})
});