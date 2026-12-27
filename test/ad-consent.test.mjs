import test from "node:test";
import assert from "node:assert/strict";
import { consentCookie, getAdConsent, hasPrivacySignal, isSameOriginPost, directAdsEnabled } from "../lib/ad-consent.ts";

const URL = "https://pdftoolkit.theaethersync.com/guides/private-pdf-workflow";
const request = (headers = {}, method = "GET") => new Request(URL, { headers, method });

test("no implied consent, old cookie or invalid value", () => {
  assert.equal(getAdConsent(request()), null);
  assert.equal(getAdConsent(request({ cookie: "pdftoolkit-advertising-consent-v1=allow" })), null);
  assert.equal(getAdConsent(request({ cookie: "pdftoolkit_ad_consent_v2=unexpected" })), null);
});

test("only the current preference cookie allows a direct ad; GPC always wins", () => {
  const cookie = "other=value; pdftoolkit_ad_consent_v2=allow";
  assert.equal(getAdConsent(request({ cookie })), "allow");
  assert.equal(getAdConsent(request({ cookie, "sec-gpc": "1" })), "decline");
  assert.equal(getAdConsent(request({ cookie: "pdftoolkit_ad_consent_v2=decline" })), "decline");
  assert.equal(hasPrivacySignal(request({ "sec-gpc": "1" })), true);
});

test("POST requires same origin and never accepts cross-site state changes", () => {
  const origin = new globalThis.URL(URL).origin;
  assert.equal(isSameOriginPost(request({ origin }, "POST")), true);
  assert.equal(isSameOriginPost(request({ origin, "sec-fetch-site": "cross-site" }, "POST")), false);
  assert.equal(isSameOriginPost(request({ origin, "sec-fetch-site": "same-site" }, "POST")), false);
  const loopback = new Request("http://localhost:3217/api/ad-consent", {
    method: "POST", headers: { origin: "http://127.0.0.1:3217", host: "127.0.0.1:3217" }
  });
  assert.equal(isSameOriginPost(loopback), true);
  const proxy = new Request("http://localhost:3000/api/ad-consent", {
    method: "POST", headers: { origin, host: new globalThis.URL(origin).host }
  });
  assert.equal(isSameOriginPost(proxy), true);
  const badHost = new Request("http://localhost:3000/api/ad-consent", {
    method: "POST", headers: { origin: "https://other.example", host: new globalThis.URL(origin).host }
  });
  assert.equal(isSameOriginPost(badHost), false);
  assert.equal(isSameOriginPost(request({ origin: "https://other.example" }, "POST")), false);
  assert.equal(isSameOriginPost(request({}, "POST")), false);
  assert.equal(isSameOriginPost(request({ origin })), false);
});

test("consent cookie is private, scoped to site, short lived", () => {
  const value = consentCookie("allow");
  assert.match(value, /^pdftoolkit_ad_consent_v2=allow;/);
  assert.match(value, /HttpOnly/);
  assert.match(value, /Secure/);
  assert.match(value, /SameSite=Strict/);
  assert.match(value, /Max-Age=2592000/);
  assert.doesNotMatch(value, /Domain=/);
});

test("approved direct ads have an independent emergency kill switch", () => {
  const old = process.env.PDFTOOLKIT_DIRECT_ADS_ENABLED;
  delete process.env.PDFTOOLKIT_DIRECT_ADS_ENABLED;
  assert.equal(directAdsEnabled(), true);
  process.env.PDFTOOLKIT_DIRECT_ADS_ENABLED = "false";
  assert.equal(directAdsEnabled(), false);
  process.env.PDFTOOLKIT_DIRECT_ADS_ENABLED = "true";
  assert.equal(directAdsEnabled(), true);
  if (old === undefined) delete process.env.PDFTOOLKIT_DIRECT_ADS_ENABLED;
  else process.env.PDFTOOLKIT_DIRECT_ADS_ENABLED = old;
});
