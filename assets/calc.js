/* Local Service Pricing Tools - shared calculator engine.
   Pure functions (no DOM) so they can be unit-tested in Node.
   All amounts are in the currency the user selects; no conversion is done. */
(function (global) {
  "use strict";

  function num(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error(name + " must be a number.");
    if (n < 0) throw new Error(name + " cannot be negative.");
    return n;
  }
  function pct(v, name) {
    var n = num(v, name);
    if (n >= 100) throw new Error(name + " must be less than 100%.");
    return n / 100;
  }
  function positive(v, name) {
    var n = num(v, name);
    if (n <= 0) throw new Error(name + " must be greater than zero.");
    return n;
  }
  // Price that leaves `margin` as a share of the selling price (not a markup on cost).
  function priceForMargin(cost, margin) {
    return cost / (1 - margin);
  }
  function money(label, value) { return { label: label, value: value, kind: "money" }; }
  function plain(label, value, suffix) { return { label: label, value: value, kind: "plain", suffix: suffix || "" }; }

  var calculators = {
    cake: function (i) {
      var ingredients = num(i.ingredients, "Ingredient cost");
      var packaging = num(i.packaging, "Packaging cost");
      var labor = num(i.laborHours, "Labor hours") * num(i.hourlyRate, "Hourly rate");
      var overheadRate = pct(i.overhead, "Overhead");
      var margin = pct(i.margin, "Profit margin");
      var servings = positive(i.servings, "Servings");
      var base = ingredients + packaging + labor;
      var overhead = base * overheadRate;
      var cost = base + overhead;
      var price = priceForMargin(cost, margin);
      return {
        headlineLabel: "Suggested selling price",
        headline: price,
        rows: [
          money("Ingredients", ingredients),
          money("Packaging", packaging),
          money("Labor", labor),
          money("Overhead", overhead),
          money("Total cost", cost),
          money("Profit included in price", price - cost),
          money("Price per serving", price / servings)
        ],
        note: "Margin is calculated as a share of the selling price, not as a markup on cost."
      };
    },

    salon: function (i) {
      var hours = positive(i.durationMinutes, "Service duration") / 60;
      var labor = hours * num(i.hourlyPay, "Stylist hourly pay");
      var products = num(i.productCost, "Product cost");
      var overhead = hours * num(i.overheadPerHour, "Overhead per hour");
      var margin = pct(i.margin, "Profit margin");
      var cost = labor + products + overhead;
      var price = priceForMargin(cost, margin);
      return {
        headlineLabel: "Suggested service price",
        headline: price,
        rows: [
          money("Stylist labor", labor),
          money("Products used", products),
          money("Chair and overhead time", overhead),
          money("Total cost per service", cost),
          money("Profit included in price", price - cost),
          money("Price per chair hour", price / hours)
        ],
        note: "Overhead per hour should cover rent, utilities, laundry, booking tools and other running costs divided by booked chair hours."
      };
    },

    cleaning: function (i) {
      var areaCharge = positive(i.areaSqFt, "Home size") * num(i.ratePerSqFt, "Rate per square foot");
      var roomsCharge = num(i.extraRooms, "Extra rooms") * num(i.extraRoomFee, "Fee per extra room");
      var extras = num(i.extras, "Extras");
      var travel = num(i.travelFee, "Travel fee");
      var discountRate = pct(i.discount, "Discount");
      var subtotal = areaCharge + roomsCharge + extras + travel;
      var discount = subtotal * discountRate;
      var total = subtotal - discount;
      return {
        headlineLabel: "Cleaning quote",
        headline: total,
        rows: [
          money("Area charge", areaCharge),
          money("Extra rooms charge", roomsCharge),
          money("Extras", extras),
          money("Travel fee", travel),
          money("Subtotal before discount", subtotal),
          money("Discount", -discount),
          money("Effective rate per square foot", total / Number(i.areaSqFt))
        ],
        note: "This is a quote built from your own rates. Walk the home first if the condition may change the time needed."
      };
    },

    plumber: function (i) {
      var laborCharge = num(i.laborHours, "Labor hours") * num(i.hourlyRate, "Hourly charge rate");
      var partsCost = num(i.partsCost, "Parts cost");
      var partsBilled = partsCost * (1 + num(i.partsMarkup, "Parts markup") / 100);
      var callout = num(i.calloutFee, "Callout fee");
      var overheadRate = pct(i.overhead, "Overhead");
      var margin = pct(i.margin, "Profit margin");
      var subtotal = laborCharge + partsBilled + callout;
      var overhead = subtotal * overheadRate;
      var price = priceForMargin(subtotal + overhead, margin);
      var directCost = laborCharge + partsCost + callout + overhead;
      return {
        headlineLabel: "Flat-rate price to quote",
        headline: price,
        rows: [
          money("Labor charge", laborCharge),
          money("Parts billed (with markup)", partsBilled),
          money("Callout fee", callout),
          money("Overhead", overhead),
          money("Parts markup included", partsBilled - partsCost),
          money("Gross profit over listed costs", price - directCost)
        ],
        note: "A flat rate protects the customer from a running clock, so build in enough time for the job to go slower than expected."
      };
    },

    bakery: function (i) {
      var units = positive(i.units, "Units per batch");
      var ingredients = num(i.batchIngredients, "Batch ingredient cost");
      var packaging = units * num(i.packagingPerUnit, "Packaging per unit");
      var labor = num(i.laborHours, "Labor hours") * num(i.hourlyRate, "Hourly rate");
      var overheadRate = pct(i.overhead, "Overhead");
      var margin = pct(i.margin, "Profit margin");
      var base = ingredients + packaging + labor;
      var overhead = base * overheadRate;
      var batchCost = base + overhead;
      var batchPrice = priceForMargin(batchCost, margin);
      return {
        headlineLabel: "Suggested price per item",
        headline: batchPrice / units,
        rows: [
          money("Batch ingredients", ingredients),
          money("Batch packaging", packaging),
          money("Batch labor", labor),
          money("Batch overhead", overhead),
          money("Total batch cost", batchCost),
          money("Cost per item", batchCost / units),
          money("Batch revenue at this price", batchPrice),
          money("Batch profit", batchPrice - batchCost)
        ],
        note: "Round the per-item price up to a clean shelf price, then check the batch profit again."
      };
    },

    restaurant: function (i) {
      var ingredient = num(i.ingredientCost, "Ingredient cost per dish");
      var wasteRate = num(i.waste, "Waste allowance") / 100;
      var adjustedIngredient = ingredient * (1 + wasteRate);
      var labor = num(i.laborPerDish, "Labor per dish");
      var overhead = num(i.overheadPerDish, "Overhead per dish");
      var target = pct(i.targetFoodCost, "Target food cost");
      if (target <= 0) throw new Error("Target food cost must be greater than zero.");
      var price = adjustedIngredient / target;
      var totalCost = adjustedIngredient + labor + overhead;
      return {
        headlineLabel: "Suggested menu price",
        headline: price,
        rows: [
          money("Ingredient cost after waste", adjustedIngredient),
          money("Labor per dish", labor),
          money("Overhead per dish", overhead),
          money("Total cost per dish", totalCost),
          money("Gross profit per dish", price - totalCost),
          plain("Gross margin", price > 0 ? ((price - totalCost) / price) * 100 : 0, "%")
        ],
        note: "The price comes from your food-cost target. Always check that labor and overhead still leave a profit."
      };
    },

    dental: function (i) {
      var baseFee = num(i.baseFee, "Quoted treatment fee");
      var labFee = num(i.labFee, "Lab and materials fee");
      var visits = num(i.visits, "Number of visits");
      var visitFees = visits * num(i.visitFee, "Fee per visit");
      var deductible = num(i.deductible, "Remaining deductible");
      var coverage = pct(i.coverage, "Insurance coverage");
      var months = positive(i.months, "Payment months");
      var total = baseFee + labFee + visitFees;
      var eligible = Math.max(total - deductible, 0);
      var insurancePays = eligible * coverage;
      var patientPays = total - insurancePays;
      return {
        headlineLabel: "Estimated amount you pay",
        headline: patientPays,
        rows: [
          money("Quoted treatment fee", baseFee),
          money("Lab and materials", labFee),
          money("Visit fees", visitFees),
          money("Total estimated cost", total),
          money("Estimated insurance payment", insurancePays),
          money("Monthly amount over chosen months", patientPays / months)
        ],
        note: "Cost estimate only, based on figures you enter. This is not medical or dental advice and does not replace a written quote from your dentist or insurer."
      };
    },

    toyStore: function (i) {
      var landed = num(i.wholesaleCost, "Wholesale cost") +
        num(i.shippingPerUnit, "Shipping per unit") +
        num(i.packagingPerUnit, "Packaging per unit");
      var fees = pct(i.platformFee, "Platform fee") + pct(i.paymentFee, "Payment fee");
      var margin = pct(i.margin, "Desired profit margin");
      var quantity = positive(i.quantity, "Quantity");
      var denominator = 1 - fees - margin;
      if (denominator <= 0) throw new Error("Fees plus margin must total less than 100% of the price.");
      var price = landed / denominator;
      var feeAmount = price * fees;
      var profitPerUnit = price - landed - feeAmount;
      return {
        headlineLabel: "Suggested retail price",
        headline: price,
        rows: [
          money("Landed cost per toy", landed),
          money("Fees per toy at this price", feeAmount),
          money("Profit per toy", profitPerUnit),
          money("Revenue for the full quantity", price * quantity),
          money("Stock cost for the full quantity", landed * quantity),
          money("Profit for the full quantity", profitPerUnit * quantity)
        ],
        note: "Fees and margin are both taken as shares of the final price, which is why the formula divides instead of adding a markup."
      };
    },

    commercialCleaning: function (i) {
      var area = positive(i.areaSqFt, "Floor area");
      var areaCharge = area * num(i.ratePerSqFt, "Rate per square foot per visit");
      var restrooms = num(i.restrooms, "Restrooms") * num(i.restroomFee, "Fee per restroom per visit");
      var supplies = num(i.suppliesPerVisit, "Supplies per visit");
      var visits = positive(i.visitsPerMonth, "Visits per month");
      var discountRate = pct(i.discount, "Contract discount");
      var subtotal = areaCharge + restrooms + supplies;
      var perVisit = subtotal * (1 - discountRate);
      return {
        headlineLabel: "Monthly contract price",
        headline: perVisit * visits,
        rows: [
          money("Area charge per visit", areaCharge),
          money("Restrooms per visit", restrooms),
          money("Supplies per visit", supplies),
          money("Subtotal per visit", subtotal),
          money("Discount per visit", -(subtotal * discountRate)),
          money("Price per visit", perVisit),
          money("Annual contract value", perVisit * visits * 12)
        ],
        note: "Commercial quotes should state exactly what is included per visit, because scope creep is where cleaning contracts lose money."
      };
    },

    freelancer: function (i) {
      var monthlyTarget = num(i.monthlyTarget, "Monthly income target");
      var monthlyCosts = num(i.monthlyCosts, "Monthly business costs");
      var taxRate = pct(i.taxReserve, "Tax reserve");
      var billablePerWeek = positive(i.billableHoursPerWeek, "Billable hours per week");
      var weeks = positive(i.workingWeeks, "Working weeks per year");
      if (weeks > 52) throw new Error("Working weeks per year cannot be more than 52.");
      var buffer = num(i.buffer, "Safety buffer") / 100;
      var annualHours = billablePerWeek * weeks;
      var grossNeeded = ((monthlyTarget + monthlyCosts) * 12) / (1 - taxRate);
      var baseRate = grossNeeded / annualHours;
      var rate = baseRate * (1 + buffer);
      return {
        headlineLabel: "Hourly rate to charge",
        headline: rate,
        rows: [
          plain("Billable hours per year", annualHours, " hours"),
          money("Gross income needed per year", grossNeeded),
          money("Rate before safety buffer", baseRate),
          money("Safety buffer per hour", rate - baseRate),
          money("Average gross per month at this rate", (rate * annualHours) / 12),
          money("Day rate (8 hours)", rate * 8)
        ],
        note: "Only billable hours count. Admin, marketing, revisions and holidays are paid for by the rate, not by extra hours."
      };
    },

    pressureWashing: function (i) {
      var area = positive(i.areaSqFt, "Area to wash");
      var rate = num(i.ratePerSqFt, "Rate per square foot");
      var surface = num(i.surfaceFactor, "Surface difficulty factor");
      if (surface <= 0) throw new Error("Surface difficulty factor must be greater than zero.");
      var chemical = num(i.chemicalCost, "Chemical cost");
      var labor = num(i.laborHours, "Labor hours") * num(i.hourlyRate, "Hourly rate");
      var equipment = num(i.equipmentCost, "Equipment cost");
      var travel = num(i.travelFee, "Travel fee");
      var margin = pct(i.margin, "Profit margin");
      var minimum = num(i.minimumCharge, "Minimum charge");
      var areaCharge = area * rate * surface;
      var cost = chemical + labor + equipment + travel;
      var price = Math.max(priceForMargin(areaCharge + cost, margin), minimum);
      var hours = Number(i.laborHours);
      return {
        headlineLabel: "Pressure washing quote",
        headline: price,
        rows: [
          money("Area charge (with surface factor)", areaCharge),
          money("Chemicals", chemical),
          money("Labor", labor),
          money("Equipment and fuel", equipment),
          money("Travel fee", travel),
          money("Price per square foot", price / area),
          money("Revenue per labor hour", hours > 0 ? price / hours : 0)
        ],
        note: "The minimum charge protects small jobs. Quote the surface you inspected, because concrete, siding, decks and roofs clean at very different speeds."
      };
    },

    houseCleaning: function (i) {
      var base = positive(i.baseHours, "Base cleaning hours") * num(i.hourlyRate, "Hourly rate");
      var extraRooms = num(i.extraRooms, "Extra bedrooms and bathrooms") * num(i.extraRoomFee, "Fee per extra room");
      var deep = num(i.deepCleanFee, "Deep or move-out fee");
      var pets = num(i.petFee, "Pet fee");
      var supplies = num(i.supplies, "Supplies");
      var travel = num(i.travelFee, "Travel fee");
      var discountRate = pct(i.frequencyDiscount, "Frequency discount");
      var visits = positive(i.visitsPerMonth, "Visits per month");
      var subtotal = base + extraRooms + deep + pets + supplies + travel;
      var perVisit = subtotal * (1 - discountRate);
      return {
        headlineLabel: "Price per house cleaning visit",
        headline: perVisit,
        rows: [
          money("Base cleaning time", base),
          money("Extra bedrooms and bathrooms", extraRooms),
          money("Deep or move-out work", deep),
          money("Pet fee", pets),
          money("Supplies", supplies),
          money("Travel fee", travel),
          money("Frequency discount", -(subtotal * discountRate)),
          money("Monthly total at this frequency", perVisit * visits)
        ],
        note: "This page prices one home per visit. For running a cleaning business, use the cleaning pricing calculator instead."
      };
    }

  };

  var symbols = { USD: "$", PKR: "Rs ", EUR: "€", GBP: "£" };

  function formatMoney(value, currency) {
    var symbol = symbols[currency] || "$";
    var sign = value < 0 ? "-" : "";
    var abs = Math.abs(value);
    var text = abs.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return sign + symbol + text;
  }
  function formatRow(row, currency) {
    if (row.kind === "money") return formatMoney(row.value, currency);
    var v = Math.round(row.value * 100) / 100;
    return v.toLocaleString("en-US") + (row.suffix || "");
  }

  function init() {
    var form = document.querySelector("form[data-calc]");
    if (!form) return;
    var type = form.getAttribute("data-calc");
    var headlineEl = document.getElementById("result-headline");
    var labelEl = document.getElementById("result-label");
    var rowsEl = document.getElementById("result-rows");
    var noteEl = document.getElementById("result-note");
    var errorEl = document.getElementById("result-error");
    var currencyEl = document.getElementById("currency");
    var lastSummary = "";

    function run() {
      var inputs = {};
      var fields = form.querySelectorAll("input[name]");
      for (var k = 0; k < fields.length; k++) inputs[fields[k].name] = fields[k].value;
      var currency = currencyEl ? currencyEl.value : "USD";
      try {
        var result = calculators[type](inputs);
        errorEl.hidden = true;
        labelEl.textContent = result.headlineLabel;
        headlineEl.textContent = formatMoney(result.headline, currency);
        rowsEl.innerHTML = "";
        var lines = [result.headlineLabel + ": " + formatMoney(result.headline, currency)];
        result.rows.forEach(function (row) {
          var li = document.createElement("li");
          var a = document.createElement("span"); a.textContent = row.label;
          var b = document.createElement("span"); b.className = "v"; b.textContent = formatRow(row, currency);
          li.appendChild(a); li.appendChild(b); rowsEl.appendChild(li);
          lines.push(row.label + ": " + formatRow(row, currency));
        });
        noteEl.textContent = result.note;
        lastSummary = lines.join("\n");
      } catch (err) {
        errorEl.hidden = false;
        errorEl.textContent = err.message;
        headlineEl.textContent = "—";
        rowsEl.innerHTML = "";
        noteEl.textContent = "";
        lastSummary = "";
      }
    }

    form.addEventListener("input", run);
    form.addEventListener("submit", function (e) { e.preventDefault(); run(); });
    var resetBtn = document.getElementById("reset-btn");
    if (resetBtn) resetBtn.addEventListener("click", function () { form.reset(); run(); });
    var copyBtn = document.getElementById("copy-btn");
    if (copyBtn) copyBtn.addEventListener("click", function () {
      if (!lastSummary) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(lastSummary).then(function () {
          copyBtn.textContent = "Copied";
          setTimeout(function () { copyBtn.textContent = "Copy result"; }, 1600);
        });
      }
    });
    run();
  }

  var api = { calculators: calculators, formatMoney: formatMoney };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.PricingTools = api;
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();
  }
})(typeof window !== "undefined" ? window : globalThis);
