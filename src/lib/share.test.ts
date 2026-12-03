import { describe, expect, it } from "vitest";
import { imageFileName, imageUrl, linkedInUrl, shareText, shareUrl, xIntentUrl } from "./share";

describe("share links", () => {
  it("always points at biviu.com/maps with the factor", () => {
    expect(shareUrl(" Coffee culture ")).toBe("https://biviu.com/maps?factor=Coffee+culture");
    expect(shareUrl("Cost & quality?")).toBe("https://biviu.com/maps?factor=Cost+%26+quality%3F");
    expect(shareUrl("")).toBe("https://biviu.com/maps");
  });

  it("builds the image URL, optionally on another origin", () => {
    expect(imageUrl("Coffee culture")).toBe("https://biviu.com/maps/api/map/image?factor=Coffee+culture");
    expect(imageUrl("", "/maps")).toBe("/maps/api/map/image");
  });

  it("writes the post text with up to three leaders", () => {
    expect(shareText("coffee culture", ["Italy", "Ethiopia", "Colombia", "Brazil"])).toBe(
      'Every country scored on "coffee culture". Top 3: Italy, Ethiopia, Colombia.',
    );
    expect(shareText("coffee", ["Italy"])).toBe('Every country scored on "coffee". Top 1: Italy.');
    expect(shareText("coffee", [])).toBe('Every country scored on "coffee".');
    expect(shareText("x".repeat(150), []).length).toBeLessThan(130);
  });

  it("encodes the X and LinkedIn share URLs", () => {
    const url = shareUrl("coffee & tea");
    const x = new URL(xIntentUrl("Hi #1", url));
    expect(x.origin + x.pathname).toBe("https://x.com/intent/post");
    expect(x.searchParams.get("text")).toBe("Hi #1");
    expect(x.searchParams.get("url")).toBe(url);
    const li = new URL(linkedInUrl(url));
    expect(li.searchParams.get("url")).toBe(url);
  });

  it("names the downloaded file after the factor", () => {
    expect(imageFileName("Café culture!")).toBe("biviu-map-cafe-culture.png");
    expect(imageFileName("咖啡")).toBe("biviu-map.png");
  });
});
