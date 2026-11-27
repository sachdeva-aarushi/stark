import { spawn } from "child_process";
import fs from "fs";

const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const port = 9555;
const userDataDir = process.env.TEMP + "\\chrome-screen-cdp-scroll";

const width = parseInt(process.argv[2] || "1440", 10);
const height = parseInt(process.argv[3] || "900", 10);
const outputFile = process.argv[4] || "screenshot.png";
const sectionId = process.argv[5] || ""; // e.g. "platform"
const percent = parseFloat(process.argv[6] || "0"); // 0 to 100

const isMobile = width < 600;

const chrome = spawn(
  chromePath,
  [
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${userDataDir}`,
    "http://localhost:3000",
  ],
  { stdio: "ignore" }
);

async function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function getWsUrl() {
  for (let i = 0; i < 25; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json`);
      const tabs = await res.json();
      const page = tabs.find((t) => t.type === "page");
      if (page && page.webSocketDebuggerUrl) {
        return page.webSocketDebuggerUrl;
      }
    } catch (e) {}
    await wait(250);
  }
  return null;
}

async function run() {
  const wsUrl = await getWsUrl();
  if (!wsUrl) {
    console.error("Could not get wsUrl");
    chrome.kill();
    process.exit(1);
  }

  const ws = new WebSocket(wsUrl);

  ws.onopen = () => {
    ws.send(JSON.stringify({ id: 1, method: "Page.enable" }));
    ws.send(JSON.stringify({ id: 2, method: "Runtime.enable" }));
    ws.send(
      JSON.stringify({
        id: 3,
        method: "Emulation.setDeviceMetricsOverride",
        params: {
          width: width,
          height: height,
          deviceScaleFactor: isMobile ? 2 : 1,
          mobile: isMobile,
        },
      })
    );

    // After initial load, perform scroll if requested
    setTimeout(() => {
      if (sectionId) {
        ws.send(
          JSON.stringify({
            id: 4,
            method: "Runtime.evaluate",
            params: {
              expression: `(() => {
                const el = document.getElementById('${sectionId}');
                if (el) {
                  const elTop = el.offsetTop;
                  const scrollableDist = Math.max(0, el.offsetHeight - window.innerHeight);
                  const targetScroll = elTop + (scrollableDist * (${percent} / 100));
                  window.scrollTo(0, targetScroll);
                  window.dispatchEvent(new Event('scroll'));
                  return { targetScroll, elTop, scrollableDist, currentY: window.scrollY };
                }
                return null;
              })()`,
            },
          })
        );
      }

      // Wait 1.2s for motion springs & transforms to settle at scroll position
      setTimeout(() => {
        ws.send(
          JSON.stringify({
            id: 5,
            method: "Page.captureScreenshot",
            params: {
              format: "png",
            },
          })
        );
      }, 1200);
    }, 1500);
  };

  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    if (data.id === 5 && data.result?.data) {
      const buffer = Buffer.from(data.result.data, "base64");
      fs.writeFileSync(outputFile, buffer);
      console.log(`Saved screenshot to ${outputFile} (${buffer.length} bytes)`);
      ws.close();
      chrome.kill();
      process.exit(0);
    }
  };

  setTimeout(() => {
    console.error("Timed out waiting for screenshot");
    ws.close();
    chrome.kill();
    process.exit(1);
  }, 14000);
}

run();
