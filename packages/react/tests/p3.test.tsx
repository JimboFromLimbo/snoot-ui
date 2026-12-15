// @vitest-environment node
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Carousel, CarouselItem, Stat, Steps, Timeline, TimelineItem } from "../src/content";
import { OtpInput, Rating, RatingDisplay } from "../src/controls";
import { ScrollArea, Shell, Sidebar, SidebarLabel, SidebarSection } from "../src/layout";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);

describe("P3 CSS components render the docs markup", () => {
  it("Stat keeps trend and tone separate", () => {
    expect(html(<Stat label="Spent" value="$2,418" delta="12% more" trend="up" tone="bad" />)).toBe(
      '<div class="sn-stat"><span class="sn-stat-label">Spent</span><span class="sn-stat-value" data-numeric="true">$2,418</span><span class="sn-stat-delta" data-trend="up" data-tone="bad">12% more</span></div>',
    );
    expect(html(<Stat label="Saved" value="$860" />)).not.toContain("sn-stat-delta");
  });

  it("Steps marks only the current step", () => {
    expect(html(<Steps steps={["A", "B", "C"]} current={1} vertical aria-label="Progress" />)).toBe(
      '<ol class="sn-steps" data-orientation="vertical" aria-label="Progress"><li>A</li><li aria-current="step">B</li><li>C</li></ol>',
    );
  });

  it("Timeline items carry time and tone", () => {
    expect(
      html(
        <Timeline>
          <TimelineItem time="Dec 14" dateTime="2026-12-14" tone="ok">
            Refund
          </TimelineItem>
        </Timeline>,
      ),
    ).toBe(
      '<ol class="sn-timeline"><li data-tone="ok"><time dateTime="2026-12-14">Dec 14</time><p>Refund</p></li></ol>',
    );
  });

  it("Carousel is a focusable, labelled region of named slides", () => {
    const out = html(
      <Carousel label="Offers" itemWidth="40%">
        <CarouselItem label="1 of 2">One</CarouselItem>
      </Carousel>,
    );
    expect(out).toBe(
      '<div class="sn-carousel" role="region" aria-roledescription="carousel" aria-label="Offers" tabindex="0" style="--sn-carousel-item-width:40%"><div class="sn-carousel-item" role="group" aria-label="1 of 2">One</div></div>',
    );
  });

  it("Rating renders one labelled radio per star", () => {
    const out = html(<Rating legend="Rate it" name="stars" defaultValue={4} />);
    expect(out.match(/type="radio"/g)).toHaveLength(5);
    expect(out).toContain('<legend class="sn-visually-hidden">Rate it</legend>');
    expect(out).toContain('aria-label="1 star" name="stars" value="1"');
    expect(out).toContain('aria-label="4 stars" name="stars" checked="" value="4"');
    expect(html(<RatingDisplay value={4.5} />)).toBe(
      '<span class="sn-rating" role="img" aria-label="4.5 out of 5" style="--value:4.5"></span>',
    );
  });

  it("OtpInput ties maxlength, pattern and box count to length", () => {
    expect(html(<OtpInput length={4} aria-label="PIN" />)).toBe(
      '<input class="sn-otp" autoComplete="one-time-code" inputMode="numeric" maxLength="4" pattern="\\d{4}" style="--length:4" aria-label="PIN"/>',
    );
  });

  it("Shell, Sidebar and ScrollArea render landmarks and regions", () => {
    expect(
      html(
        <Shell>
          <Sidebar label="Main">
            <SidebarLabel>Settings</SidebarLabel>
            <SidebarSection title="Budgets" open>
              <a href="/food">Food</a>
            </SidebarSection>
          </Sidebar>
        </Shell>,
      ),
    ).toBe(
      '<div class="sn-shell"><nav class="sn-sidebar" aria-label="Main"><p class="sn-sidebar-label">Settings</p><details class="sn-sidebar-section" open=""><summary>Budgets</summary><a href="/food">Food</a></details></nav></div>',
    );
    expect(html(<ScrollArea label="Activity" maxHeight="200px" />)).toBe(
      '<div class="sn-scroll" tabindex="0" role="region" aria-label="Activity" style="--sn-scroll-max-height:200px"></div>',
    );
  });
});
