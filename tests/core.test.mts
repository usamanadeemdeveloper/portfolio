import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isReservedOwnerEmail } from "../app/lib/contact/reservedEmails.ts";
import { isRateLimited } from "../app/lib/ai/rateLimit.ts";
import {
  createModerationToken,
  verifyModerationToken,
} from "../app/lib/testimonials/moderationToken.ts";
import { formatDuration } from "../app/lib/formatDuration.ts";
import { getProjectLink } from "../app/lib/projectLink.ts";
import { parseAgentMessage } from "../app/components/AiAssistant/agentMessageParser.ts";

describe("reserved owner email guard", () => {
  it("blocks reserved owner emails case-insensitively", () => {
    assert.equal(
      isReservedOwnerEmail("UsamaNadeemDeveloper@gmail.com"),
      true
    );
    assert.equal(
      isReservedOwnerEmail("  owner@example.com ", "owner@example.com"),
      true
    );
  });

  it("allows unrelated visitor emails", () => {
    assert.equal(
      isReservedOwnerEmail("client@company.com", "owner@example.com"),
      false
    );
  });
});

describe("testimonial moderation HMAC tokens", () => {
  it("creates and verifies valid approve/reject tokens", () => {
    process.env.TESTIMONIAL_MODERATE_SECRET = "test-secret-key";
    const token = createModerationToken("doc-123", "approve", 60_000);
    const verified = verifyModerationToken(token);
    assert.ok(verified);
    assert.equal(verified.id, "doc-123");
    assert.equal(verified.action, "approve");
  });

  it("rejects tampered or expired tokens", () => {
    process.env.TESTIMONIAL_MODERATE_SECRET = "test-secret-key";
    const token = createModerationToken("doc-123", "reject", 60_000);
    assert.equal(verifyModerationToken(`${token}x`), null);

    const expired = createModerationToken("doc-123", "approve", -1000);
    assert.equal(verifyModerationToken(expired), null);
  });
});

describe("agent message parser", () => {
  it("extracts AGENT_ACTION and FOLLOW_UP_CHIPS cleanly", () => {
    const raw =
      'Here is your brief.\n[[AGENT_ACTION:{"type":"prefill_contact_form","payload":{"subject":"Next.js Site","message":"Build portal"}}]]\n[[FOLLOW_UP_CHIPS:["Book a call","See Next.js work"]]]';
    const parsed = parseAgentMessage(raw);
    assert.equal(parsed.cleanContent, "Here is your brief.");
    assert.equal(parsed.actions.length, 1);
    assert.equal(parsed.actions[0].type, "prefill_contact_form");
    assert.deepEqual(parsed.followUpChips, [
      "Book a call",
      "See Next.js work",
    ]);
  });

  it("strips incomplete streaming marker tails", () => {
    const partial = "Working on it... [[AGENT_ACTION:{\"type\":\"scroll";
    const parsed = parseAgentMessage(partial);
    assert.equal(parsed.cleanContent, "Working on it...");
  });
});

describe("in-memory IP rate limiter", () => {
  it("allows up to 20 requests and blocks the 21st", () => {
    const ip = `test-ip-${Date.now()}`;
    for (let i = 0; i < 20; i++) {
      assert.equal(isRateLimited(ip), false);
    }
    assert.equal(isRateLimited(ip), true);
  });
});

describe("project links", () => {
  const demo = "https://demo.vercel.app";

  it("picks the button from the URL", () => {
    const kindOf = (linkToBuild: string) => getProjectLink({ linkToBuild }).kind;
    assert.equal(kindOf(demo), "live");
    assert.equal(kindOf("https://github.com/supabase/supabase/pull/1"), "code");
    assert.equal(kindOf("https://www.agensi.io/skills/x"), "store");
    assert.equal(kindOf("https://notgithub.com"), "live");
  });

  it("hides the link while paused or private and restores it when live", () => {
    const paused = getProjectLink({ linkToBuild: demo, status: "paused" });
    assert.equal(paused.kind, "paused");
    assert.equal(paused.href, null);

    const hidden = getProjectLink({ linkToBuild: demo, status: "private" });
    assert.equal(hidden.kind, "private");
    assert.equal(hidden.href, null);

    const live = getProjectLink({ linkToBuild: demo, status: "live" });
    assert.equal(live.href, `${demo}/`);
  });

  it("never opens placeholder, unsafe or missing links", () => {
    for (const linkToBuild of [
      "https://private-comapany-project-no-link",
      "https://private-company-project.com",
      "javascript:alert(1)",
      "not a url",
      null,
    ]) {
      assert.equal(getProjectLink({ linkToBuild }).href, null);
    }
  });
});

it("formatDuration shows lengths the way video players do", () => {
  assert.equal(formatDuration(194.7), "3:14");
  assert.equal(formatDuration(673), "11:13");
  assert.equal(formatDuration(5), "0:05");
  assert.equal(formatDuration(0), null);
  assert.equal(formatDuration(null), null);
});
