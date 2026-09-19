// src/routes/api/report/+server.js
import { json } from '@sveltejs/kit';
import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';
import { STAGE2_FLAG, CHALLENGE_HOST } from '$env/static/private';

const FLAG = STAGE2_FLAG || 'RCTF{placeholder_set_real_flag_in_env}';

export async function POST({ request }) {
  const { url } = await request.json().catch(() => ({}));
  if (!url) return json({ error: 'missing url' }, { status: 400 });

  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return json({ error: 'invalid url' }, { status: 400 });
  }

  // Only let the bot visit your own challenge domain — prevents this
  // endpoint being abused as an open SSRF/browsing proxy.
  if (CHALLENGE_HOST && parsed.host !== CHALLENGE_HOST) {
    return json({ error: `url must be on ${CHALLENGE_HOST}` }, { status: 400 });
  }

  let browser;
  try {
    browser = await puppeteer.launch({
      args: chromium.args,
      executablePath: await chromium.executablePath(),
      headless: chromium.headless
    });
    const page = await browser.newPage();

    await page.setCookie({
      name: 'flag',
      value: FLAG,
      domain: parsed.hostname,
      path: '/',
      httpOnly: false // must be readable by document.cookie for this challenge to be solvable
    });

    await page.goto(parsed.toString(), { waitUntil: 'networkidle0', timeout: 10000 });
    await new Promise((r) => setTimeout(r, 2000)); // let injected JS run

    await browser.close();
    return json({ status: 'bot visited your link' });
  } catch (e) {
    if (browser) await browser.close();
    return json({ error: 'bot failed to load the page' }, { status: 500 });
  }
}
