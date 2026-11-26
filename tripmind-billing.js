/* =========================================================
   TRIP MIND — POST-PAYMENT E-TICKET, BILL & PDF GENERATOR
========================================================= */
(function () {
    // 1. EDIT YOUR TRIP MIND COMPANY HEADER DETAILS HERE
    const TRIP_MIND_CONFIG = {
        brandName: "TRIP MIND",
        tagline: "AI-Powered Smart Travel & Holiday Bookings",
        address: "Trip Mind Travel Hub, Beach Road, Visakhapatnam, Andhra Pradesh - 530002",
        helpline: " 7981518982 / +91 9490485829",
        email: " tripminddesignation@.com",
        gstin: "GSTIN: 37AABCT8421K1Z5",
        logoPath: "image/logo2.png"
    };

    // Smart Hotel, Food & Timing Presets for Popular Destinations
    const DESTINATION_DEFAULTS = {
        vizag: {
            hotel: "Novotel Visakhapatnam Varun Beach & Araku Resort",
            entryTime: "12:00 PM (Check-In)",
            exitTime: "11:00 AM (Check-Out)",
            food: "Complimentary Buffet Breakfast, Araku Bamboo Lunch & Dinner Included",
            days: 3,
            basePrice: 12000
        },
        araku: {
            hotel: "Haritha Valley Resort & Vizag Beachfront Stay",
            entryTime: "12:00 PM (Check-In)",
            exitTime: "11:00 AM (Check-Out)",
            food: "Complimentary Breakfast, Local Tribal Cuisine Lunch & Dinner Included",
            days: 3,
            basePrice: 12000
        },
        goa: {
            hotel: "Taj Holiday Village & Baga Beachfront Resort, Goa",
            entryTime: "02:00 PM (Check-In)",
            exitTime: "11:00 AM (Check-Out)",
            food: "Buffet Breakfast, Beach Shack Lunch & Sunset Gala Dinner Included",
            days: 4,
            basePrice: 18500
        },
        manali: {
            hotel: "The Himalayan Snow Crest Resort & Spa, Manali",
            entryTime: "01:00 PM (Check-In)",
            exitTime: "11:00 AM (Check-Out)",
            food: "Hot Buffet Breakfast, Evening Tea/Snacks & Candlelight Dinner Included",
            days: 5,
            basePrice: 19999
        }
    };

    const DAY_HIGHLIGHTS = [
        "Arrival, Hotel Check-In & Local Welcome Tour",
        "Full-Day Iconic Sightseeing & Cultural Experience",
        "Adventure Excursion, Scenic Viewpoints & Shopping",
        "Leisure Exploration, Signature Dining & Evening Activities",
        "Sunrise Experience, Souvenir Tour & Departure Transfer"
    ];

    let latestBooking = null;

    // 2. INJECT PROFESSIONAL MODAL & E-TICKET STYLES
    function injectStyles() {
        if (document.getElementById("tm-billing-styles")) return;
        const style = document.createElement("style");
        style.id = "tm-billing-styles";
        style.textContent = `
            .tm-bill-overlay {
                display: none;
                position: fixed;
                inset: 0;
                background: rgba(7, 17, 38, 0.82);
                backdrop-filter: blur(6px);
                z-index: 99999;
                align-items: center;
                justify-content: center;
                padding: 16px;
                overflow-y: auto;
            }
            .tm-bill-overlay.open { display: flex; }
            .tm-bill-modal {
                background: #ffffff;
                color: #0f172a;
                width: 100%;
                max-width: 790px;
                max-height: 92vh;
                overflow-y: auto;
                border-radius: 18px;
                padding: 26px;
                position: relative;
                box-shadow: 0 26px 65px rgba(0, 0, 0, 0.42);
                font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
            }
            .tm-close-btn {
                position: absolute;
                top: 14px;
                right: 16px;
                width: 34px;
                height: 34px;
                border-radius: 50%;
                border: none;
                background: #f1f5f9;
                color: #334155;
                font-size: 20px;
                font-weight: 700;
                cursor: pointer;
            }
            .tm-close-btn:hover { background: #e2e8f0; }
            .tm-form-title { font-size: 22px; font-weight: 800; color: #0c4a6e; margin-bottom: 4px; }
            .tm-form-sub { font-size: 13.5px; color: #64748b; margin-bottom: 16px; }
            .tm-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
            .tm-grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; }
            .tm-field { margin-bottom: 12px; }
            .tm-field label {
                display: block;
                font-size: 12.5px;
                font-weight: 700;
                color: #334155;
                margin-bottom: 5px;
            }
            .tm-field input, .tm-field select, .tm-field textarea {
                width: 100%;
                padding: 10px 12px;
                border: 1.5px solid #cbd5e1;
                border-radius: 10px;
                font-size: 14px;
                color: #0f172a;
                outline: none;
                box-sizing: border-box;
                background: #ffffff;
            }
            .tm-field input:focus, .tm-field select:focus, .tm-field textarea:focus {
                border-color: #0284c7;
            }
            .tm-pay-methods {
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                gap: 8px;
                margin-bottom: 14px;
            }
            .tm-pay-opt {
                border: 1.5px solid #cbd5e1;
                border-radius: 10px;
                padding: 10px 8px;
                text-align: center;
                font-size: 13px;
                font-weight: 700;
                color: #334155;
                cursor: pointer;
                background: #f8fafc;
                transition: 0.2s;
            }
            .tm-pay-opt.active {
                border-color: #0284c7;
                background: #e0f2fe;
                color: #0369a1;
            }
            .tm-live-fare {
                background: #f0f9ff;
                border: 1.5px solid #bae6fd;
                border-radius: 12px;
                padding: 12px 16px;
                margin-bottom: 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                flex-wrap: wrap;
                gap: 8px;
                font-size: 14px;
                color: #0c4a6e;
            }
            .tm-live-fare strong { font-size: 19px; color: #0369a1; }
            .tm-primary-btn {
                width: 100%;
                padding: 13px 20px;
                border: none;
                border-radius: 12px;
                background: linear-gradient(135deg, #0284c7 0%, #2563eb 100%);
                color: #ffffff;
                font-size: 15.5px;
                font-weight: 800;
                cursor: pointer;
            }
            .tm-primary-btn:hover { opacity: 0.94; }
            .tm-secondary-btn {
                padding: 12px 18px;
                border: 1.5px solid #cbd5e1;
                border-radius: 12px;
                background: #f8fafc;
                color: #1e293b;
                font-size: 14.5px;
                font-weight: 700;
                cursor: pointer;
            }

            /* On-Screen Travel Ticket & Invoice Sheet */
            .tm-ticket-sheet {
                border: 1.5px solid #cbd5e1;
                border-radius: 14px;
                overflow: hidden;
                background: #ffffff;
            }
            .tm-inv-header {
                background: linear-gradient(135deg, #0c4a6e 0%, #0284c7 60%, #0ea5e9 100%);
                color: #ffffff;
                padding: 20px 22px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 16px;
                flex-wrap: wrap;
            }
            .tm-inv-brand { display: flex; align-items: center; gap: 12px; }
            .tm-inv-logo {
                width: 58px;
                height: 58px;
                border-radius: 50%;
                object-fit: cover;
                background: #ffffff;
                border: 2px solid #ffffff;
            }
            .tm-inv-brand h2 { margin: 0; font-size: 22px; font-weight: 900; letter-spacing: 0.5px; }
            .tm-inv-brand p { margin: 3px 0 0; font-size: 12px; opacity: 0.94; max-width: 350px; line-height: 1.45; }
            .tm-inv-meta { text-align: right; font-size: 12.5px; line-height: 1.55; }
            .tm-confirmed-badge {
                display: inline-block;
                background: #22c55e;
                color: #ffffff;
                font-size: 11px;
                font-weight: 800;
                padding: 3px 11px;
                border-radius: 999px;
                margin-top: 4px;
                letter-spacing: 0.4px;
            }
            .tm-inv-body { padding: 20px 22px; }
            .tm-info-section {
                background: #f8fafc;
                border: 1px solid #e2e8f0;
                border-radius: 11px;
                padding: 14px 16px;
                margin-bottom: 14px;
            }
            .tm-info-heading {
                font-size: 12px;
                font-weight: 800;
                color: #0369a1;
                text-transform: uppercase;
                letter-spacing: 0.7px;
                margin-bottom: 8px;
                border-bottom: 1px solid #e2e8f0;
                padding-bottom: 5px;
            }
            .tm-info-grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 7px 18px;
                font-size: 13.5px;
                color: #1e293b;
            }
            .tm-info-grid strong { color: #0f172a; }
            .tm-table-wrap { overflow-x: auto; margin-bottom: 16px; }
            .tm-table {
                width: 100%;
                border-collapse: collapse;
                font-size: 12.8px;
            }
            .tm-table th {
                background: #eff6ff;
                color: #0c4a6e;
                padding: 9px 8px;
                text-align: left;
                border-bottom: 2px solid #bae6fd;
                font-weight: 800;
            }
            .tm-table td {
                padding: 9px 8px;
                border-bottom: 1px solid #e2e8f0;
                vertical-align: top;
                color: #1e293b;
            }
            .tm-right { text-align: right !important; white-space: nowrap; }
            .tm-bottom-summary {
                display: flex;
                justify-content: space-between;
                align-items: flex-start;
                gap: 16px;
                flex-wrap: wrap;
                border-top: 2px solid #e2e8f0;
                padding-top: 14px;
            }
            .tm-pay-box { font-size: 13px; color: #334155; line-height: 1.65; }
            .tm-total-card {
                text-align: right;
                min-width: 230px;
                font-size: 13.5px;
                line-height: 1.75;
            }
            .tm-final-total {
                font-size: 20px;
                font-weight: 900;
                color: #0c4a6e;
                border-top: 1.5px solid #cbd5e1;
                padding-top: 6px;
                margin-top: 4px;
            }
            .tm-guidelines {
                margin-top: 14px;
                background: #fffbeb;
                border: 1px solid #fde68a;
                border-radius: 10px;
                padding: 10px 14px;
                font-size: 12px;
                color: #78350f;
                line-height: 1.5;
            }
            .tm-action-bar {
                display: flex;
                gap: 10px;
                margin-top: 16px;
                flex-wrap: wrap;
            }
            .tm-action-bar .tm-primary-btn { flex: 1; min-width: 220px; }

            /* Floating Re-Download Last Ticket Button */
            .tm-floating-ticket-btn {
                position: fixed;
                bottom: 20px;
                right: 20px;
                z-index: 9990;
                background: linear-gradient(135deg, #0c4a6e, #0284c7);
                color: #ffffff;
                border: 1.5px solid #7dd3fc;
                border-radius: 999px;
                padding: 11px 18px;
                font-size: 13.5px;
                font-weight: 700;
                cursor: pointer;
                box-shadow: 0 10px 26px rgba(2, 132, 199, 0.4);
                display: none;
            }
            .tm-floating-ticket-btn.show { display: inline-flex; align-items: center; gap: 8px; }

            @media (max-width: 650px) {
                .tm-grid-2, .tm-grid-3, .tm-info-grid { grid-template-columns: 1fr; }
                .tm-pay-methods { grid-template-columns: repeat(2, 1fr); }
                .tm-inv-meta { text-align: left; }
            }
        `;
        document.head.appendChild(style);
    }

    function ensureOverlay() {
        injectStyles();
        let overlay = document.getElementById("tm-bill-overlay");
        if (!overlay) {
            overlay = document.createElement("div");
            overlay.id = "tm-bill-overlay";
            overlay.className = "tm-bill-overlay";
            overlay.innerHTML = `<div class="tm-bill-modal" id="tm-bill-modal-body"></div>`;
            overlay.addEventListener("click", function (e) {
                if (e.target === overlay) closeOverlay();
            });
            document.body.appendChild(overlay);
        }
        return overlay;
    }

    function closeOverlay() {
        const overlay = document.getElementById("tm-bill-overlay");
        if (overlay) overlay.classList.remove("open");
    }

    function getDestinationPreset(destName) {
        const lower = (destName || "").toLowerCase();
        for (const key in DESTINATION_DEFAULTS) {
            if (lower.includes(key)) return DESTINATION_DEFAULTS[key];
        }
        return {
            hotel: `${destName || "Signature"} Grand Luxury Resort & Suites`,
            entryTime: "12:00 PM (Check-In)",
            exitTime: "11:00 AM (Check-Out)",
            food: "Complimentary Buffet Breakfast, Local Lunch & Dinner Included",
            days: 3,
            basePrice: 14500
        };
    }

    function addDaysToDate(dateStr, daysToAdd) {
        const d = dateStr ? new Date(dateStr) : new Date();
        d.setDate(d.getDate() + Math.max(1, Number(daysToAdd) - 1));
        return d.toISOString().split("T")[0];
    }

    function formatDisplayDate(dateStr) {
        if (!dateStr) return "Flexible";
        const d = new Date(dateStr + "T00:00:00");
        return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
    }

    // Build exact day-by-day pricing so every single day's breakdown adds up cleanly
    function buildDailyBreakdown(days, packageTotal) {
        const numDays = Math.max(1, parseInt(days, 10) || 1);
        const total = Math.max(1000, Math.round(Number(packageTotal) || 12000));
        const basePerDay = Math.floor(total / numDays);
        const remainder = total - (basePerDay * numDays);

        const rows = [];
        for (let d = 1; d <= numDays; d++) {
            const dayTotal = d === 1 ? basePerDay + remainder : basePerDay;
            const hotelCost = Math.round(dayTotal * 0.55);
            const foodCost = Math.round(dayTotal * 0.25);
            const activityCost = dayTotal - hotelCost - foodCost;
            const highlight = DAY_HIGHLIGHTS[(d - 1) % DAY_HIGHLIGHTS.length];

            rows.push({
                day: `Day ${d}`,
                plan: highlight,
                hotelCost: hotelCost,
                foodCost: foodCost,
                activityCost: activityCost,
                dayTotal: dayTotal
            });
        }
        return rows;
    }

    // 3. STEP A: OPEN TRAVELLER DETAILS, HOTEL INFO & PAYMENT MODAL
    function openCheckout(tripInput) {
        const opts = tripInput || {};
        const destName = opts.destination || opts.title || "Vizag Beach & Araku Valley";
        const preset = getDestinationPreset(destName);

        const initDays = Number(opts.days) || preset.days;
        const initPrice = Number(String(opts.price || opts.amount || preset.basePrice).replace(/[^0-9.]/g, "")) || preset.basePrice;
        const initHotel = opts.hotel || preset.hotel;
        const initFood = opts.food || preset.food;
        const initTravelers = Number(opts.travelers) || 1;

        const savedName = localStorage.getItem("tripMindName") || "";
        const savedEmail = localStorage.getItem("tripMindEmail") || "";
        const savedPhone = localStorage.getItem("tripMindPhone") || "";
        const savedAddress = localStorage.getItem("tripMindAddress") || "";

        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 2);
        const defaultCheckIn = tomorrow.toISOString().split("T")[0];

        const overlay = ensureOverlay();
        document.getElementById("tm-bill-modal-body").innerHTML = `
            <button type="button" class="tm-close-btn" onclick="TripMindBilling.close()">×</button>
            <div class="tm-form-title">✈️ Complete Booking & Generate E-Ticket PDF</div>
            <div class="tm-form-sub">Confirm traveller details, hotel preferences & payment method to receive your official Trip Mind ticket</div>

            <form id="tm-checkout-form">
                <div class="tm-grid-2">
                    <div class="tm-field">
                        <label>Traveller Full Name *</label>
                        <input type="text" id="tm-tr-name" value="${savedName}" placeholder="Enter traveller full name" required>
                    </div>
                    <div class="tm-field">
                        <label>Traveller Mobile Number *</label>
                        <input type="tel" id="tm-tr-phone" value="${savedPhone}" placeholder="10-digit mobile number" required>
                    </div>
                </div>

                <div class="tm-field">
                    <label>Traveller Address *</label>
                    <input type="text" id="tm-tr-address" value="${savedAddress}" placeholder="Door No, Street, City, State, Pincode" required>
                </div>

                <div class="tm-grid-3">
                    <div class="tm-field">
                        <label>Destination *</label>
                        <input type="text" id="tm-dest" value="${destName}" required>
                    </div>
                    <div class="tm-field">
                        <label>Number of Days *</label>
                        <input type="number" id="tm-days" min="1" max="15" value="${initDays}" required>
                    </div>
                    <div class="tm-field">
                        <label>Travellers *</label>
                        <input type="number" id="tm-pax" min="1" max="12" value="${initTravelers}" required>
                    </div>
                </div>

                <div class="tm-grid-2">
                    <div class="tm-field">
                        <label>Hotel Name *</label>
                        <input type="text" id="tm-hotel" value="${initHotel}" required>
                    </div>
                    <div class="tm-field">
                        <label>Check-In Date *</label>
                        <input type="date" id="tm-checkin-date" value="${defaultCheckIn}" required>
                    </div>
                </div>

                <div class="tm-grid-2">
                    <div class="tm-field">
                        <label>Hotel Entry (Check-In) Timing *</label>
                        <input type="text" id="tm-entry-time" value="${preset.entryTime}" required>
                    </div>
                    <div class="tm-field">
                        <label>Hotel Exit (Check-Out) Timing *</label>
                        <input type="text" id="tm-exit-time" value="${preset.exitTime}" required>
                    </div>
                </div>

                <div class="tm-field">
                    <label>Hotel Food / Meal Plan *</label>
                    <select id="tm-food-plan">
                        <option value="${initFood}" selected>${initFood}</option>
                        <option value="All-Inclusive (Buffet Breakfast, Lunch, Evening Snacks & Dinner)">All-Inclusive (Breakfast, Lunch, Snacks & Dinner)</option>
                        <option value="MAP Plan (Complimentary Buffet Breakfast & Dinner)">MAP Plan (Complimentary Breakfast & Dinner)</option>
                        <option value="CP Plan (Complimentary Morning Buffet Breakfast Only)">CP Plan (Morning Buffet Breakfast Only)</option>
                    </select>
                </div>

                <div class="tm-field">
                    <label>Select Payment Method *</label>
                    <input type="hidden" id="tm-pay-method" value="PhonePe (UPI)">
                    <div class="tm-pay-methods" id="tm-pay-options">
                        <div class="tm-pay-opt active" data-val="PhonePe (UPI)">📱 PhonePe</div>
                        <div class="tm-pay-opt" data-val="Google Pay (UPI)">💳 Google Pay</div>
                        <div class="tm-pay-opt" data-val="Paytm (UPI)">📲 Paytm</div>
                        <div class="tm-pay-opt" data-val="UPI ID / QR">⚡ Other UPI</div>
                        <div class="tm-pay-opt" data-val="Debit / Credit Card">💳 Card</div>
                        <div class="tm-pay-opt" data-val="Net Banking">🏦 Net Banking</div>
                    </div>
                </div>

                <div class="tm-live-fare">
                    <div>
                        <div style="font-size:12.5px; color:#475569;">Base Package (incl. Hotel, Food & Sightseeing) + 5% GST</div>
                        <div id="tm-fare-breakdown-text" style="font-size:13px; font-weight:600;"></div>
                    </div>
                    <strong id="tm-final-payable-display">₹0.00</strong>
                </div>

                <button type="submit" id="tm-pay-submit-btn" class="tm-primary-btn">
                    Pay & Generate Official Ticket PDF →
                </button>
            </form>
        `;

        // Live fare recalculation if user changes days or travellers
        const perPersonPerDay = Math.round(initPrice / Math.max(1, initDays));
        function updateLiveFare() {
            const d = Math.max(1, parseInt(document.getElementById("tm-days").value, 10) || 1);
            const pax = Math.max(1, parseInt(document.getElementById("tm-pax").value, 10) || 1);
            const baseSub = (d === initDays ? initPrice : perPersonPerDay * d) * pax;
            const gst = Math.round(baseSub * 0.05);
            const grand = baseSub + gst;

            document.getElementById("tm-fare-breakdown-text").textContent =
                `Subtotal: ₹${baseSub.toLocaleString("en-IN")} + GST (5%): ₹${gst.toLocaleString("en-IN")}`;
            document.getElementById("tm-final-payable-display").textContent =
                `₹${grand.toLocaleString("en-IN")}.00`;
            document.getElementById("tm-pay-submit-btn").textContent =
                `Pay ₹${grand.toLocaleString("en-IN")} & Generate Ticket PDF →`;

            return { baseSub, gst, grand };
        }
        updateLiveFare();
        document.getElementById("tm-days").addEventListener("input", updateLiveFare);
        document.getElementById("tm-pax").addEventListener("input", updateLiveFare);

        // Payment pill selection
        document.querySelectorAll("#tm-pay-options .tm-pay-opt").forEach(pill => {
            pill.addEventListener("click", function () {
                document.querySelectorAll("#tm-pay-options .tm-pay-opt").forEach(p => p.classList.remove("active"));
                this.classList.add("active");
                document.getElementById("tm-pay-method").value = this.getAttribute("data-val");
            });
        });

        // Submit payment & build bill
        document.getElementById("tm-checkout-form").addEventListener("submit", function (e) {
            e.preventDefault();
            const totals = updateLiveFare();
            const trName = document.getElementById("tm-tr-name").value.trim();
            const trPhone = document.getElementById("tm-tr-phone").value.trim();
            const trAddress = document.getElementById("tm-tr-address").value.trim();
            const dest = document.getElementById("tm-dest").value.trim();
            const days = Math.max(1, parseInt(document.getElementById("tm-days").value, 10) || 1);
            const nights = Math.max(0, days - 1);
            const pax = Math.max(1, parseInt(document.getElementById("tm-pax").value, 10) || 1);
            const hotel = document.getElementById("tm-hotel").value.trim();
            const checkInDate = document.getElementById("tm-checkin-date").value;
            const checkOutDate = addDaysToDate(checkInDate, days);
            const entryTime = document.getElementById("tm-entry-time").value.trim();
            const exitTime = document.getElementById("tm-exit-time").value.trim();
            const foodPlan = document.getElementById("tm-food-plan").value;
            const paymentMethod = document.getElementById("tm-pay-method").value;

            // Remember customer details for next booking
            localStorage.setItem("tripMindName", trName);
            localStorage.setItem("tripMindPhone", trPhone);
            localStorage.setItem("tripMindAddress", trAddress);

            const ticketNo = "TM-" + Math.floor(100000 + Math.random() * 900000);
            const pnrCode = "PNR" + Math.random().toString(36).substring(2, 8).toUpperCase();
            const now = new Date();

            latestBooking = {
                ticketNo: ticketNo,
                pnrCode: pnrCode,
                transactionId: "TXN" + Date.now().toString().slice(-9),
                bookingDate: now.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }),
                traveller: {
                    name: trName,
                    email: savedEmail || "Registered Traveller",
                    phone: trPhone,
                    address: trAddress,
                    pax: pax
                },
                trip: {
                    destination: dest,
                    days: days,
                    nights: nights,
                    durationLabel: `${days} Days / ${nights} Nights`,
                    checkInDate: formatDisplayDate(checkInDate),
                    checkOutDate: formatDisplayDate(checkOutDate),
                    hotel: hotel,
                    entryTime: entryTime,
                    exitTime: exitTime,
                    foodPlan: foodPlan
                },
                dailyRows: buildDailyBreakdown(days, totals.baseSub),
                subtotal: totals.baseSub,
                gst: totals.gst,
                grandTotal: totals.grand,
                paymentMethod: paymentMethod
            };

            // Save to LocalStorage ticket history
            const history = JSON.parse(localStorage.getItem("tripMindBills") || "[]");
            history.unshift(latestBooking);
            localStorage.setItem("tripMindBills", JSON.stringify(history.slice(0, 20)));
            refreshFloatingButton();

            if (typeof window.onTripMindPaymentComplete === "function") {
                window.onTripMindPaymentComplete(latestBooking);
            }

            showTicketOnScreen(latestBooking);
        });

        overlay.classList.add("open");
    }

    // 4. STEP B: SHOW OFFICIAL E-TICKET & BILL ON SCREEN
    function showTicketOnScreen(bk) {
        const overlay = ensureOverlay();
        const rowsHTML = bk.dailyRows.map(r => `
            <tr>
                <td><strong>${r.day}</strong></td>
                <td>${r.plan}</td>
                <td class="tm-right">₹${r.hotelCost.toLocaleString("en-IN")}</td>
                <td class="tm-right">₹${r.foodCost.toLocaleString("en-IN")}</td>
                <td class="tm-right">₹${r.activityCost.toLocaleString("en-IN")}</td>
                <td class="tm-right"><strong>₹${r.dayTotal.toLocaleString("en-IN")}</strong></td>
            </tr>
        `).join("");

        document.getElementById("tm-bill-modal-body").innerHTML = `
            <button type="button" class="tm-close-btn" onclick="TripMindBilling.close()">×</button>
            <div style="text-align:center; margin-bottom:14px;">
                <span style="color:#16a34a; font-weight:800; font-size:15px;">✅ Payment Confirmed via ${bk.paymentMethod}! Your E-Ticket & Bill is Ready.</span>
            </div>

            <div class="tm-ticket-sheet">
                <div class="tm-inv-header">
                    <div class="tm-inv-brand">
                        <img src="${TRIP_MIND_CONFIG.logoPath}" alt="Trip Mind Logo" class="tm-inv-logo" onerror="this.style.display='none'">
                        <div>
                            <h2>${TRIP_MIND_CONFIG.brandName}</h2>
                            <p>${TRIP_MIND_CONFIG.address}<br>24×7 Helpline: ${TRIP_MIND_CONFIG.helpline} | ${TRIP_MIND_CONFIG.gstin}</p>
                        </div>
                    </div>
                    <div class="tm-inv-meta">
                        <div><strong>Ticket No:</strong> ${bk.ticketNo}</div>
                        <div><strong>PNR Code:</strong> ${bk.pnrCode}</div>
                        <div><strong>Booked On:</strong> ${bk.bookingDate}</div>
                        <span class="tm-confirmed-badge">CONFIRMED & PAID</span>
                    </div>
                </div>

                <div class="tm-inv-body">
                    <!-- Traveller Info -->
                    <div class="tm-info-section">
                        <div class="tm-info-heading">Traveller Details</div>
                        <div class="tm-info-grid">
                            <div><strong>Traveller Name:</strong> ${bk.traveller.name}</div>
                            <div><strong>Mobile Number:</strong> ${bk.traveller.phone}</div>
                            <div><strong>No. of Travellers:</strong> ${bk.traveller.pax} Person(s)</div>
                            <div><strong>Email:</strong> ${bk.traveller.email}</div>
                            <div style="grid-column: 1 / -1;"><strong>Address:</strong> ${bk.traveller.address}</div>
                        </div>
                    </div>

                    <!-- Trip & Hotel Info -->
                    <div class="tm-info-section">
                        <div class="tm-info-heading">Trip, Hotel & Food Booking Details</div>
                        <div class="tm-info-grid">
                            <div><strong>Destination:</strong> ${bk.trip.destination}</div>
                            <div><strong>Duration:</strong> ${bk.trip.durationLabel}</div>
                            <div><strong>Hotel Name:</strong> ${bk.trip.hotel}</div>
                            <div><strong>Travel Dates:</strong> ${bk.trip.checkInDate} to ${bk.trip.checkOutDate}</div>
                            <div><strong>Hotel Entry Timing:</strong> ${bk.trip.entryTime}</div>
                            <div><strong>Hotel Exit Timing:</strong> ${bk.trip.exitTime}</div>
                            <div style="grid-column: 1 / -1;"><strong>Hotel Food Details:</strong> ${bk.trip.foodPlan}</div>
                        </div>
                    </div>

                    <!-- Everyday Price Breakdown Table -->
                    <div class="tm-table-wrap">
                        <table class="tm-table">
                            <thead>
                                <tr>
                                    <th>Day</th>
                                    <th>Itinerary Details</th>
                                    <th class="tm-right">Hotel Stay</th>
                                    <th class="tm-right">Food / Meals</th>
                                    <th class="tm-right">Sightseeing</th>
                                    <th class="tm-right">Day Total</th>
                                </tr>
                            </thead>
                            <tbody>${rowsHTML}</tbody>
                        </table>
                    </div>

                    <!-- Payment & Overall Final Amount -->
                    <div class="tm-bottom-summary">
                        <div class="tm-pay-box">
                            <div><strong>Payment Method:</strong> ${bk.paymentMethod}</div>
                            <div><strong>Transaction ID:</strong> ${bk.transactionId}</div>
                            <div><strong>Payment Status:</strong> Verified & Paid</div>
                        </div>
                        <div class="tm-total-card">
                            <div>Package Subtotal: <strong>₹${bk.subtotal.toLocaleString("en-IN")}.00</strong></div>
                            <div>GST & Service Tax (5%): <strong>₹${bk.gst.toLocaleString("en-IN")}.00</strong></div>
                            <div class="tm-final-total">Final Paid Amount: ₹${bk.grandTotal.toLocaleString("en-IN")}.00</div>
                        </div>
                    </div>

                    <div class="tm-guidelines">
                        <strong>Important Travel Guidelines:</strong> Please carry a valid Govt. Photo ID (Aadhaar / Passport / Driving License) along with this E-Ticket during hotel check-in. For 24×7 travel assistance, call Trip Mind Helpline at <strong>${TRIP_MIND_CONFIG.helpline}</strong>.
                    </div>
                </div>
            </div>

            <div class="tm-action-bar">
                <button type="button" class="tm-primary-btn" id="tm-download-pdf-btn" onclick="TripMindBilling.downloadPDF()">
                    ⬇️ Download E-Ticket & Bill PDF
                </button>
                <button type="button" class="tm-secondary-btn" onclick="window.print()">
                    🖨️ Print Ticket
                </button>
            </div>
        `;

        overlay.classList.add("open");
    }

    function loadLogoBase64(url) {
        return new Promise((resolve) => {
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.onload = function () {
                try {
                    const canvas = document.createElement("canvas");
                    canvas.width = img.naturalWidth || 120;
                    canvas.height = img.naturalHeight || 120;
                    canvas.getContext("2d").drawImage(img, 0, 0);
                    resolve(canvas.toDataURL("image/png"));
                } catch (e) { resolve(null); }
            };
            img.onerror = function () { resolve(null); };
            img.src = url;
        });
    }

    // 5. STEP C: GENERATE & DOWNLOAD PROFESSIONAL A4 PDF E-TICKET & BILL
    async function downloadPDF(bookingOverride) {
        const bk = bookingOverride || latestBooking;
        if (!bk) return;

        if (!window.jspdf || !window.jspdf.jsPDF) {
            alert("PDF library is still loading. Please check your internet connection and try again.");
            return;
        }

        const btn = document.getElementById("tm-download-pdf-btn");
        if (btn) {
            btn.disabled = true;
            btn.textContent = "Generating PDF Ticket...";
        }

        const { jsPDF } = window.jspdf;
        const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

        // Top Travel Header Banner
        doc.setFillColor(12, 74, 110);
        doc.rect(0, 0, 210, 40, "F");

        const logoData = await loadLogoBase64(TRIP_MIND_CONFIG.logoPath);
        if (logoData) {
            doc.addImage(logoData, "PNG", 14, 8, 22, 22);
        } else {
            doc.setFillColor(255, 255, 255);
            doc.circle(25, 19, 10, "F");
            doc.setTextColor(12, 74, 110);
            doc.setFont("helvetica", "bold");
            doc.setFontSize(11);
            doc.text("TM", 25, 21, { align: "center" });
        }

        // Website Name, Address & Helpline
        doc.setTextColor(255, 255, 255);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(18);
        doc.text(TRIP_MIND_CONFIG.brandName, 41, 14);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.2);
        const addrLines = doc.splitTextToSize(TRIP_MIND_CONFIG.address, 96);
        doc.text(addrLines, 41, 20);
        doc.text(`24x7 Helpline: ${TRIP_MIND_CONFIG.helpline}`, 41, 30);
        doc.text(`${TRIP_MIND_CONFIG.email} | ${TRIP_MIND_CONFIG.gstin}`, 41, 35);

        // Right Header: Ticket Number, PNR, Date & Confirmed Pill
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10.5);
        doc.text("E-TICKET & TAX INVOICE", 196, 11, { align: "right" });
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.5);
        doc.text(`Ticket No: ${bk.ticketNo}`, 196, 17, { align: "right" });
        doc.text(`PNR Code: ${bk.pnrCode}`, 196, 22, { align: "right" });
        doc.text(`Date: ${bk.bookingDate}`, 196, 27, { align: "right" });

        doc.setFillColor(34, 197, 94);
        doc.roundedRect(160, 30, 36, 6.5, 2, 2, "F");
        doc.setFont("helvetica", "bold");
        doc.setFontSize(8);
        doc.text("CONFIRMED & PAID", 178, 34.4, { align: "center" });

        // Traveller Details Box
        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(203, 213, 225);
        doc.roundedRect(14, 45, 182, 28, 2.5, 2.5, "FD");

        doc.setTextColor(12, 74, 110);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9.5);
        doc.text("TRAVELLER DETAILS", 19, 51);

        doc.setTextColor(30, 41, 59);
        doc.setFontSize(9);
        doc.setFont("helvetica", "bold"); doc.text("Traveller Name:", 19, 57.5);
        doc.setFont("helvetica", "normal"); doc.text(bk.traveller.name, 47, 57.5);

        doc.setFont("helvetica", "bold"); doc.text("Mobile No:", 116, 57.5);
        doc.setFont("helvetica", "normal"); doc.text(bk.traveller.phone, 136, 57.5);

        doc.setFont("helvetica", "bold"); doc.text("Travellers:", 19, 63);
        doc.setFont("helvetica", "normal"); doc.text(`${bk.traveller.pax} Person(s)`, 47, 63);

        doc.setFont("helvetica", "bold"); doc.text("Email:", 116, 63);
        doc.setFont("helvetica", "normal"); doc.text(bk.traveller.email, 136, 63);

        doc.setFont("helvetica", "bold"); doc.text("Address:", 19, 68.5);
        doc.setFont("helvetica", "normal");
        doc.text(doc.splitTextToSize(bk.traveller.address, 144), 47, 68.5);

        // Trip, Hotel, Timings & Food Box
        doc.setFillColor(240, 249, 255);
        doc.setDrawColor(186, 230, 253);
        doc.roundedRect(14, 77, 182, 39, 2.5, 2.5, "FD");

        doc.setTextColor(12, 74, 110);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9.5);
        doc.text("TRIP, HOTEL & FOOD DETAILS", 19, 83);

        doc.setTextColor(30, 41, 59);
        doc.setFontSize(9);
        doc.setFont("helvetica", "bold"); doc.text("Destination:", 19, 89.5);
        doc.setFont("helvetica", "normal"); doc.text(bk.trip.destination, 45, 89.5);

        doc.setFont("helvetica", "bold"); doc.text("Duration:", 116, 89.5);
        doc.setFont("helvetica", "normal"); doc.text(bk.trip.durationLabel, 136, 89.5);

        doc.setFont("helvetica", "bold"); doc.text("Hotel Name:", 19, 95.5);
        doc.setFont("helvetica", "normal"); doc.text(doc.splitTextToSize(bk.trip.hotel, 68), 45, 95.5);

        doc.setFont("helvetica", "bold"); doc.text("Dates:", 116, 95.5);
        doc.setFont("helvetica", "normal"); doc.text(`${bk.trip.checkInDate} - ${bk.trip.checkOutDate}`, 136, 95.5);

        doc.setFont("helvetica", "bold"); doc.text("Entry Timing:", 19, 103);
        doc.setFont("helvetica", "normal"); doc.text(bk.trip.entryTime, 45, 103);

        doc.setFont("helvetica", "bold"); doc.text("Exit Timing:", 116, 103);
        doc.setFont("helvetica", "normal"); doc.text(bk.trip.exitTime, 136, 103);

        doc.setFont("helvetica", "bold"); doc.text("Food Plan:", 19, 109.5);
        doc.setFont("helvetica", "normal");
        doc.text(doc.splitTextToSize(bk.trip.foodPlan, 146), 45, 109.5);

        // Day-by-Day Price Breakdown Table
        const tableRows = bk.dailyRows.map(r => [
            r.day,
            r.plan,
            "Rs. " + r.hotelCost.toLocaleString("en-IN"),
            "Rs. " + r.foodCost.toLocaleString("en-IN"),
            "Rs. " + r.activityCost.toLocaleString("en-IN"),
            "Rs. " + r.dayTotal.toLocaleString("en-IN")
        ]);

        const tableConfig = {
            startY: 121,
            head: [["Day", "Daily Itinerary & Inclusions", "Hotel Stay", "Food", "Sightseeing", "Day Price"]],
            body: tableRows,
            theme: "grid",
            headStyles: { fillColor: [12, 74, 110], textColor: 255, fontStyle: "bold", fontSize: 8.5 },
            styles: { fontSize: 8.5, cellPadding: 2.8, textColor: [30, 41, 59] },
            columnStyles: {
                0: { halign: "center", fontStyle: "bold", cellWidth: 16 },
                2: { halign: "right", cellWidth: 24 },
                3: { halign: "right", cellWidth: 22 },
                4: { halign: "right", cellWidth: 24 },
                5: { halign: "right", fontStyle: "bold", cellWidth: 26 }
            }
        };

        if (typeof doc.autoTable === "function") {
            doc.autoTable(tableConfig);
        } else if (window.jspdf && typeof window.jspdf.autoTable === "function") {
            window.jspdf.autoTable(doc, tableConfig);
        }

        let finalY = (doc.lastAutoTable && doc.lastAutoTable.finalY) ? doc.lastAutoTable.finalY + 8 : 190;
        if (finalY > 235) {
            doc.addPage();
            finalY = 20;
        }

        // Left: Payment Information Box
        doc.setFillColor(240, 253, 244);
        doc.setDrawColor(134, 239, 172);
        doc.roundedRect(14, finalY, 94, 30, 2, 2, "FD");

        doc.setTextColor(22, 101, 52);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9.5);
        doc.text("PAYMENT CONFIRMATION", 19, finalY + 7);

        doc.setTextColor(30, 41, 59);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.8);
        doc.text(`Paid Via: ${bk.paymentMethod}`, 19, finalY + 13.5);
        doc.text(`Transaction ID: ${bk.transactionId}`, 19, finalY + 19.5);
        doc.text(`Status: PAID & TICKET CONFIRMED`, 19, finalY + 25.5);

        // Right: Overall Final Amount Summary Box
        doc.setFillColor(239, 246, 255);
        doc.setDrawColor(147, 197, 253);
        doc.roundedRect(114, finalY, 82, 30, 2, 2, "FD");

        doc.setTextColor(51, 65, 85);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.text("Package Subtotal:", 119, finalY + 7.5);
        doc.text("Rs. " + bk.subtotal.toLocaleString("en-IN") + ".00", 191, finalY + 7.5, { align: "right" });

        doc.text("GST & Taxes (5%):", 119, finalY + 13.5);
        doc.text("Rs. " + bk.gst.toLocaleString("en-IN") + ".00", 191, finalY + 13.5, { align: "right" });

        doc.setDrawColor(12, 74, 110);
        doc.line(119, finalY + 17.5, 191, finalY + 17.5);

        doc.setTextColor(12, 74, 110);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(11.5);
        doc.text("Final Amount:", 119, finalY + 25);
        doc.text("Rs. " + bk.grandTotal.toLocaleString("en-IN") + ".00", 191, finalY + 25, { align: "right" });

        // Travel Guidelines & Footer
        const noteY = finalY + 37;
        doc.setFillColor(255, 251, 235);
        doc.setDrawColor(253, 230, 138);
        doc.roundedRect(14, noteY, 182, 16, 2, 2, "FD");
        doc.setTextColor(120, 53, 15);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(8.2);
        doc.text("IMPORTANT CHECK-IN & SUPPORT NOTE:", 18, noteY + 5.5);
        doc.setFont("helvetica", "normal");
        doc.text(
            "Carry a valid Govt. Photo ID with this E-Ticket during hotel check-in. For 24x7 assistance or itinerary changes, call " + TRIP_MIND_CONFIG.helpline + ".",
            18, noteY + 10.5, { maxWidth: 174 }
        );

        doc.setTextColor(100, 116, 139);
        doc.setFont("helvetica", "italic");
        doc.setFontSize(8);
        doc.text("Thank you for travelling with Trip Mind! Have a safe and memorable journey.", 105, 286, { align: "center" });

        // Download PDF directly to device
        doc.save(`TripMind_Ticket_${bk.ticketNo}.pdf`);

        if (btn) {
            btn.disabled = false;
            btn.textContent = "⬇️ Download E-Ticket & Bill PDF";
        }
    }

    // Floating re-download button for the customer's latest ticket
    function refreshFloatingButton() {
        injectStyles();
        let floatBtn = document.getElementById("tm-floating-ticket-btn");
        if (!floatBtn) {
            floatBtn = document.createElement("button");
            floatBtn.id = "tm-floating-ticket-btn";
            floatBtn.className = "tm-floating-ticket-btn";
            floatBtn.onclick = function () {
                const bills = JSON.parse(localStorage.getItem("tripMindBills") || "[]");
                if (bills.length > 0) showTicketOnScreen(bills[0]);
            };
            document.body.appendChild(floatBtn);
        }
        const bills = JSON.parse(localStorage.getItem("tripMindBills") || "[]");
        if (bills.length > 0) {
            floatBtn.innerHTML = `🎫 View / Download Ticket (${bills[0].ticketNo})`;
            floatBtn.classList.add("show");
        }
    }

    window.addEventListener("DOMContentLoaded", refreshFloatingButton);

    // Expose public API
    window.TripMindBilling = {
        openCheckout: openCheckout,
        showTicket: showTicketOnScreen,
        downloadPDF: downloadPDF,
        close: closeOverlay
    };
})();