import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { preparePricing } from "./pricing.ts";
import { getSection } from "./sections.ts";
import { prepareSection } from "./validate.ts";

const clients = getSection("clients")!;

describe("lost rows: id-less pricing row with content", () => {
  it("returns ok false with path services.1.id when a service has labels and a rate but no id", () => {
    const result = preparePricing({
      services: [
        {
          id: "valid-svc",
          quoteService: "bottleneck",
          name: { en: "Bottleneck", fr: "Goulot" },
          unitLabel: { en: "units", fr: "unités" },
          quantityLabel: { en: "How many?", fr: "Combien?" },
          ratePerUnit: "1.25",
          setupFee: "500",
          minimum: "1000",
        },
        {
          quoteService: "bottleneck",
          name: { en: "New Service", fr: "Nouveau Service" },
          unitLabel: { en: "units", fr: "unités" },
          quantityLabel: { en: "How many?", fr: "Combien?" },
          ratePerUnit: "2.50",
          setupFee: "0",
          minimum: "0",
        },
      ],
      options: [],
      rangeSpreadPct: "20",
      roundTo: "50",
    });
    assert.equal(result.ok, false);
    assert.ok(result.errors.some((e) => e.path === "services.1.id"));
    assert.equal(
      result.errors.find((e) => e.path === "services.1.id")?.message,
      "Give this row an id, or remove it."
    );
  });

  it("returns ok true when a pricing row is completely empty", () => {
    const result = preparePricing({
      services: [
        {
          id: "valid-svc",
          quoteService: "bottleneck",
          name: { en: "Bottleneck", fr: "Goulot" },
          unitLabel: { en: "units", fr: "unités" },
          quantityLabel: { en: "How many?", fr: "Combien?" },
          ratePerUnit: "1.25",
          setupFee: "500",
          minimum: "1000",
        },
        {},
      ],
      options: [],
      rangeSpreadPct: "20",
      roundTo: "50",
    });
    assert.equal(result.ok, true);
  });
});

describe("lost rows: name-less client row with content", () => {
  it("returns ok false with path 'name' when a client has a quote but no name", () => {
    const result = prepareSection(clients, {
      items: [{ "quote.text": { en: "Great work", fr: "" } }],
    });
    assert.equal(result.ok, false);
    const nameError = result.errors.find((e) => e.path === "name");
    assert.ok(nameError);
    assert.equal(nameError.index, 0);
    assert.equal(nameError.message, "Add the client's name, or remove this row.");
  });
});
