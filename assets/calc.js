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
    },

    lawnCare: function (i) {
      var area = positive(i.lawnSqFt, "Lawn size");
      var pace = positive(i.mowingRateSqFtPerHour, "Mowing pace");
      var mowingHours = area / pace;
      var trimMinutes = num(i.trimMinutes, "Trimming and edging minutes");
      var driveMinutes = num(i.driveMinutes, "Drive minutes");
      var totalHours = mowingHours + (trimMinutes + driveMinutes) / 60;
      var labor = totalHours * num(i.laborRatePerHour, "Labor rate per hour");
      var equipment = totalHours * num(i.equipmentPerHour, "Equipment cost per hour");
      var fuel = num(i.fuelAndSupplies, "Fuel and supplies");
      var overheadRate = pct(i.overhead, "Overhead");
      var margin = pct(i.margin, "Profit margin");
      var minimum = num(i.minimumCharge, "Minimum charge");
      var visits = positive(i.visitsPerMonth, "Visits per month");
      var base = labor + equipment + fuel;
      var overhead = base * overheadRate;
      var cost = base + overhead;
      var price = Math.max(priceForMargin(cost, margin), minimum);
      return {
        headlineLabel: "Price per lawn care visit",
        headline: price,
        rows: [
          money("Labor", labor),
          money("Equipment", equipment),
          money("Fuel and supplies", fuel),
          money("Overhead", overhead),
          money("Total cost per visit", cost),
          money("Profit included in price", price - cost),
          money("Monthly total at this frequency", price * visits),
          money("Price per 1,000 square feet", price / (area / 1000)),
          plain("Total time per visit", totalHours, " hours"),
          plain("Mowing time", mowingHours, " hours")
        ],
        note: "The minimum charge protects small lawns, because drive time, unloading and trimming still happen however small the grass area is."
      };
    }
,
    handyman: function (i) {
      var jobHours = positive(i.jobHours, "Hours on site");
      var driveMinutes = num(i.driveMinutes, "Drive minutes");
      var totalHours = jobHours + driveMinutes / 60;
      var labor = totalHours * num(i.laborRatePerHour, "Labor rate per hour");
      var materials = num(i.materialsCost, "Materials cost");
      var markup = pct(i.materialsMarkup, "Materials markup");
      var overheadRate = pct(i.overhead, "Overhead");
      var margin = pct(i.margin, "Profit margin");
      var minimum = num(i.minimumCharge, "Minimum charge");
      var laborWithOverhead = labor * (1 + overheadRate);
      var laborPrice = priceForMargin(laborWithOverhead, margin);
      var materialsCharged = materials * (1 + markup);
      var price = Math.max(laborPrice + materialsCharged, minimum);
      return {
        headlineLabel: "Handyman job price",
        headline: price,
        rows: [
          money("Labor", labor),
          money("Overhead on labor", laborWithOverhead - labor),
          money("Labor price with margin", laborPrice),
          money("Materials charged", materialsCharged),
          money("Profit included in labor price", laborPrice - laborWithOverhead),
          money("Effective rate per hour on site", price / jobHours),
          plain("Total time including drive", totalHours, " hours")
        ],
        note: "The minimum charge protects small jobs, because drive time, setup and tools still happen however small the task is."
      };
    },
    dogGrooming: function (i) {
      var minutes = positive(i.groomMinutes, "Groom time");
      var hours = minutes / 60;
      var labor = hours * num(i.laborRatePerHour, "Labor rate per hour");
      var supplies = num(i.suppliesCost, "Supplies cost per dog");
      var overhead = num(i.overheadPerDog, "Overhead per dog");
      var margin = pct(i.margin, "Profit margin");
      var minimum = num(i.minimumCharge, "Minimum charge");
      var cost = labor + supplies + overhead;
      var price = Math.max(priceForMargin(cost, margin), minimum);
      return {
        headlineLabel: "Dog grooming price",
        headline: price,
        rows: [
          money("Labor", labor),
          money("Supplies", supplies),
          money("Overhead per dog", overhead),
          money("Total cost per dog", cost),
          money("Profit included in price", price - cost),
          money("Profit per grooming hour", (price - cost) / hours),
          money("Price per grooming hour", price / hours),
          plain("Groom time", hours, " hours")
        ],
        note: "The minimum charge protects small or quick grooms, because booking, handling, setup and cleanup still happen however small the dog is."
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

  function showToast(msg) {
    var el = document.querySelector(".pms-toast");
    if (!el) {
      el = document.createElement("div");
      el.className = "pms-toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("is-visible");
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.classList.remove("is-visible"); }, 1800);
  }

  function enhanceChrome() {
    // Clean brand mark SVG beside logo text
    var logo = document.querySelector("header.site .logo");
    if (logo && !logo.querySelector(".pms-logo-badge")) {
      var badge = document.createElement("span");
      badge.className = "pms-logo-badge";
      badge.setAttribute("aria-hidden", "true");
      badge.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none">' +
        '<rect x="3" y="3" width="18" height="18" rx="5" stroke="#102a71" stroke-width="2"/>' +
        '<path d="M7.5 8h9" stroke="#0f766e" stroke-width="2" stroke-linecap="round"/>' +
        '<circle cx="8.5" cy="12.5" r="1.2" fill="#102a71"/>' +
        '<circle cx="12" cy="12.5" r="1.2" fill="#102a71"/>' +
        '<circle cx="15.5" cy="12.5" r="1.2" fill="#0f766e"/>' +
        '<circle cx="8.5" cy="16" r="1.2" fill="#102a71"/>' +
        '<circle cx="12" cy="16" r="1.2" fill="#102a71"/>' +
        '<rect x="14.3" y="14.8" width="2.4" height="2.4" rx="0.6" fill="#e5a519"/>' +
        '</svg>';
      logo.insertBefore(badge, logo.firstChild);
    }

    // Active link detection + mouse-interactive sliding pill nav
    var nav = document.querySelector("nav.main");
    if (nav && !nav.querySelector(".nav-pill-slider")) {
      var links = Array.prototype.slice.call(nav.querySelectorAll("a"));
      var path = (window.location.pathname || "/").replace(/\/+$/, "/");
      var activeLink = links[0] || null;
      links.forEach(function (a) {
        var href = a.getAttribute("href") || "";
        var resolved;
        try {
          resolved = new URL(a.href, window.location.origin).pathname.replace(/\/+$/, "/");
        } catch (e) {
          resolved = href;
        }
        if (href.indexOf("#tools") !== -1) return;
        if (resolved === path) activeLink = a;
      });
      if (activeLink) activeLink.classList.add("is-active");

      var slider = document.createElement("span");
      slider.className = "nav-pill-slider";
      slider.setAttribute("aria-hidden", "true");
      nav.insertBefore(slider, nav.firstChild);
      nav.classList.add("has-slider");

      function moveTo(target) {
        if (!target || !target.offsetWidth) {
          slider.style.opacity = "0";
          return;
        }
        var navRect = nav.getBoundingClientRect();
        var tRect = target.getBoundingClientRect();
        slider.style.width = tRect.width + "px";
        slider.style.transform = "translateX(" + (tRect.left - navRect.left) + "px)";
        slider.style.opacity = "1";
        links.forEach(function (l) {
          l.classList.toggle("is-pill-active", l === target);
        });
      }

      links.forEach(function (a) {
        a.addEventListener("mouseenter", function () { moveTo(a); });
        a.addEventListener("focus", function () { moveTo(a); });
      });
      nav.addEventListener("mouseleave", function () { moveTo(activeLink); });
      window.addEventListener("resize", function () { moveTo(activeLink); });
      requestAnimationFrame(function () { moveTo(activeLink); });

      // Phone thumb-zone bottom nav mirroring exact site links
      if (!document.querySelector(".mobile-bottom-nav")) {
        var iconMap = {
          "Home": '<path d="M4 11 12 4l8 7v9a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z"/>',
          "Tools": '<rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/>',
          "About": '<circle cx="12" cy="12" r="9"/><path d="M12 10v6M12 7.5h.01"/>',
          "Contact": '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'
        };
        var bnav = document.createElement("nav");
        bnav.className = "mobile-bottom-nav";
        bnav.setAttribute("aria-label", "Mobile navigation");
        links.slice(0, 4).forEach(function (a) {
          var label = (a.textContent || "").trim();
          var ba = document.createElement("a");
          ba.href = a.getAttribute("href") || "";
          if (a === activeLink) ba.className = "is-active";
          var svg = iconMap[label] || iconMap["Tools"];
          ba.innerHTML =
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            svg + '</svg><span>' + label + '</span>';
          bnav.appendChild(ba);
        });
        document.body.appendChild(bnav);
      }
    }

    // Keyboard "/" shortcut to focus directory search on homepage
    var dirSearch = document.getElementById("tool-directory-search");
    if (dirSearch) {
      var wrap = dirSearch.parentNode;
      if (wrap && !wrap.querySelector(".search-kbd-hint")) {
        var kbd = document.createElement("span");
        kbd.className = "search-kbd-hint";
        kbd.setAttribute("aria-hidden", "true");
        kbd.textContent = "/";
        wrap.appendChild(kbd);
      }
      document.addEventListener("keydown", function (e) {
        if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || "")) {
          e.preventDefault();
          dirSearch.focus();
        } else if (e.key === "Escape" && document.activeElement === dirSearch && dirSearch.value) {
          dirSearch.value = "";
          dirSearch.dispatchEvent(new Event("input", { bubbles: true }));
        }
      });
    }
  }

  function pickSecondaryRow(rows) {
    if (!rows || !rows.length) return null;
    var priorities = [
      /price per serving/i,
      /price per chair hour/i,
      /effective rate/i,
      /gross profit/i,
      /batch profit/i,
      /monthly total/i,
      /total profit/i,
      /profit included/i,
      /food cost/i,
      /monthly payment/i
    ];
    for (var p = 0; p < priorities.length; p++) {
      for (var r = 0; r < rows.length; r++) {
        if (priorities[p].test(rows[r].label)) return rows[r];
      }
    }
    return rows[rows.length - 1];
  }

  function computeGauge(type, result) {
    var rows = result.rows || [];
    function valOf(regex) {
      for (var i = 0; i < rows.length; i++) {
        if (regex.test(rows[i].label) && isFinite(rows[i].value)) return Math.max(0, rows[i].value);
      }
      return 0;
    }
    var total = Math.max(0.01, Math.abs(result.headline || 0));
    var a, b, c, lA, lB, lC;

    if (type === "cake" || type === "bakery") {
      a = valOf(/ingredients/i) + valOf(/packaging/i) + valOf(/labor/i);
      b = valOf(/overhead/i);
      c = valOf(/profit/i);
      lA = "Direct"; lB = "Overhead"; lC = "Profit";
    } else if (type === "salon") {
      a = valOf(/labor/i) + valOf(/products/i);
      b = valOf(/overhead/i);
      c = valOf(/profit/i);
      lA = "Direct"; lB = "Chair"; lC = "Profit";
    } else if (type === "dogGrooming") {
      a = valOf(/labor/i) + valOf(/supplies/i);
      b = valOf(/overhead/i);
      c = valOf(/profit included/i);
      lA = "Direct"; lB = "Overhead"; lC = "Profit";
    } else if (type === "cleaning" || type === "house-cleaning") {
      a = valOf(/area charge|base cleaning/i) + valOf(/rooms/i) + valOf(/deep/i);
      b = valOf(/extras|supplies|travel|pet/i);
      c = Math.max(0, valOf(/subtotal/i) ? valOf(/subtotal/i) - a - b : valOf(/discount/i));
      lA = "Core"; lB = "Add-ons"; lC = "Adjust";
    } else if (type === "plumber") {
      a = valOf(/labor/i) + valOf(/parts billed/i);
      b = valOf(/callout/i) + valOf(/overhead/i);
      c = valOf(/gross profit|markup/i);
      lA = "Work & parts"; lB = "Overhead"; lC = "Profit";
    } else if (type === "restaurant") {
      a = valOf(/ingredient/i) + valOf(/labor/i);
      b = valOf(/overhead/i);
      c = Math.max(0, total - a - b);
      lA = "Direct"; lB = "Overhead"; lC = "Margin";
    } else if (type === "dental") {
      a = valOf(/quoted|treatment|lab/i);
      b = valOf(/visit|deductible/i);
      c = valOf(/insurance|coverage/i);
      lA = "Care"; lB = "Fees"; lC = "Covered";
    } else if (type === "toy" || type === "retail") {
      a = valOf(/wholesale/i) + valOf(/shipping/i) + valOf(/packaging/i);
      b = valOf(/platform|payment/i);
      c = valOf(/profit/i);
      lA = "Cost"; lB = "Fees"; lC = "Profit";
    } else {
      a = rows[0] ? Math.max(0, rows[0].value) : 0;
      b = rows[1] ? Math.max(0, rows[1].value) : 0;
      c = rows[2] ? Math.max(0, rows[2].value) : 0;
      lA = "Base"; lB = "Overhead"; lC = "Margin";
    }

    var sum = a + b + c;
    if (sum <= 0) {
      return [
        { label: lA, pct: 34, cls: "pine" },
        { label: lB, pct: 33, cls: "navy" },
        { label: lC, pct: 33, cls: "gold" }
      ];
    }
    return [
      { label: lA, pct: Math.min(100, Math.round((a / sum) * 100)), cls: "pine" },
      { label: lB, pct: Math.min(100, Math.round((b / sum) * 100)), cls: "navy" },
      { label: lC, pct: Math.min(100, Math.round((c / sum) * 100)), cls: "gold" }
    ];
  }

  function init() {
    enhanceChrome();

    var form = document.querySelector("form[data-calc]");
    if (!form) return;
    var type = form.getAttribute("data-calc");
    var headlineEl = document.getElementById("result-headline");
    var labelEl = document.getElementById("result-label");
    var rowsEl = document.getElementById("result-rows");
    var noteEl = document.getElementById("result-note");
    var errorEl = document.getElementById("result-error");
    var currencyEl = document.getElementById("currency");
    var resultPanel = headlineEl ? headlineEl.closest(".result") : null;
    var lastSummary = "";

    // Upgrade Reset button text visually to clean "Reset" (no harsh icon/label clutter)
    var resetBtn = document.getElementById("reset-btn");
    if (resetBtn) {
      resetBtn.textContent = "Reset";
      resetBtn.setAttribute("aria-label", "Reset calculator to example values");
    }

    // Wrap headline block in recessed 3D LCD screen + unified light highlight pill
    var secondaryEl = null;
    var gaugeEl = null;
    if (resultPanel && labelEl && headlineEl && !resultPanel.querySelector(".lcd-screen")) {
      var resHeading = resultPanel.querySelector("h2");
      if (resHeading && !resHeading.querySelector(".result-subnote")) {
        var sub = document.createElement("span");
        sub.className = "result-subnote";
        sub.textContent = "Example result";
        resHeading.appendChild(sub);
      }

      var lcd = document.createElement("div");
      lcd.className = "lcd-screen is-loading";
      labelEl.parentNode.insertBefore(lcd, labelEl);
      lcd.appendChild(labelEl);
      lcd.appendChild(headlineEl);

      secondaryEl = document.createElement("p");
      secondaryEl.className = "result-secondary";
      secondaryEl.id = "result-secondary";
      lcd.appendChild(secondaryEl);

      // 3-bar Cost Structure Gauge
      gaugeEl = document.createElement("div");
      gaugeEl.className = "cost-gauge";
      gaugeEl.setAttribute("aria-label", "Cost structure breakdown");
      lcd.parentNode.insertBefore(gaugeEl, rowsEl);

      // Remove skeleton shimmer smoothly after brief initial settle
      setTimeout(function () {
        lcd.classList.remove("is-loading");
      }, 420);
    }

    // Add Print Quote button alongside Copy result
    var copyBtn = document.getElementById("copy-btn");
    if (copyBtn && copyBtn.parentNode && !document.getElementById("print-btn")) {
      var printBtn = document.createElement("button");
      printBtn.type = "button";
      printBtn.id = "print-btn";
      printBtn.className = "btn ghost";
      printBtn.textContent = "Print quote";
      printBtn.addEventListener("click", function () { window.print(); });
      copyBtn.parentNode.appendChild(printBtn);
    }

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

        if (secondaryEl) {
          var sec = pickSecondaryRow(result.rows);
          if (sec) {
            secondaryEl.classList.remove("is-error");
            secondaryEl.textContent = formatRow(sec, currency) + " · " + sec.label;
            secondaryEl.hidden = false;
          } else {
            secondaryEl.hidden = true;
          }
        }

        if (gaugeEl) {
          var bars = computeGauge(type, result);
          gaugeEl.hidden = false;
          gaugeEl.innerHTML = bars.map(function (b) {
            return (
              '<div class="gauge-col">' +
                '<span class="gauge-pct">' + b.pct + '%</span>' +
                '<div class="gauge-track"><div class="gauge-fill ' + b.cls + '" style="height:' + Math.max(5, b.pct) + '%"></div></div>' +
                '<span class="gauge-label">' + b.label + '</span>' +
              '</div>'
            );
          }).join("");
        }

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
        if (secondaryEl) {
          secondaryEl.hidden = false;
          secondaryEl.classList.add("is-error");
          secondaryEl.textContent = "Check input values";
        }
        if (gaugeEl) gaugeEl.hidden = true;
        rowsEl.innerHTML = "";
        noteEl.textContent = "";
        lastSummary = "";
      }
    }

    form.addEventListener("input", run);
    form.addEventListener("change", run);
    form.addEventListener("submit", function (e) { e.preventDefault(); run(); });
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        form.reset();
        run();
        showToast("Reset to example values");
      });
    }
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        if (!lastSummary) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(lastSummary).then(function () {
            copyBtn.textContent = "Copied";
            showToast("Quote copied to clipboard");
            setTimeout(function () { copyBtn.textContent = "Copy result"; }, 1600);
          });
        }
      });
    }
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
