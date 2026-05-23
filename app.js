// ==========================================
// APP STATE & SEED DATA INITIALIZATION
// ==========================================

const DEFAULT_STATE = {
    theme: 'dark',
    activeRole: 'customer',
    activeNavId: 'nav-cust-sub',
    forcedDeclines: false,
    plans: [
        {
            id: 'free',
            name: 'Free Tier',
            costMonthly: 0,
            costAnnual: 0,
            seats: 1,
            apiLimit: 1000,
            seatOverage: 0,
            apiOverage: 0,
            features: ['1 User Included', '1,000 API Calls/mo', 'Community Forums']
        },
        {
            id: 'starter',
            name: 'Starter Tier',
            costMonthly: 19,
            costAnnual: 180,
            seats: 3,
            apiLimit: 5000,
            seatOverage: 5,
            apiOverage: 0.10,
            features: ['3 Users Included', '5,000 API Calls/mo', 'Standard Email Support']
        },
        {
            id: 'growth',
            name: 'Growth Tier',
            costMonthly: 49,
            costAnnual: 470,
            seats: 5,
            apiLimit: 10000,
            seatOverage: 5,
            apiOverage: 0.05,
            features: ['5 Users Included', '10,000 API Calls/mo', 'Priority support support', 'API Integration']
        },
        {
            id: 'enterprise',
            name: 'Enterprise Tier',
            costMonthly: 199,
            costAnnual: 1910,
            seats: 20,
            apiLimit: 50000,
            seatOverage: 3,
            apiOverage: 0.02,
            features: ['20 Users Included', '50,000 API Calls/mo', 'Dedicated support support', 'SLA Guarantee']
        }
    ],
    customerSubscription: {
        planId: 'growth',
        billingCycle: 'monthly',
        seatsUsed: 8,
        apiCallsUsed: 12500,
        status: 'Active',
        nextRenewalDate: '2026-06-23',
        appliedCoupon: null,
        cardDetails: {
            holder: 'Alex Rivera',
            number: '4242 4242 4242 4242',
            expiry: '12/29',
            cvc: '***'
        }
    },
    coupons: [
        { id: 'SAVE20', discountType: 'percentage', discountValue: 20, desc: '20% off monthly subscriptions', redemptions: 4, status: 'Active' },
        { id: 'FIXED10', discountType: 'fixed', discountValue: 10, desc: '$10 off monthly subscription cost', redemptions: 11, status: 'Active' },
        { id: 'SUMMER50', discountType: 'percentage', discountValue: 50, desc: '50% off subscription cost', redemptions: 0, status: 'Active' }
    ],
    invoices: [
        {
            id: 'INV-2026-001',
            date: '2026-03-23',
            period: '2026-03-23 to 2026-04-23',
            baseCharge: 49.00,
            seatSurcharge: 15.00,
            apiSurcharge: 1.25,
            discountAmount: 0.00,
            taxAmount: 5.38,
            totalAmount: 70.63,
            status: 'Paid',
            paymentRef: 'TXN_98721345',
            email: 'alex.rivera@example.com',
            customerName: 'Alex Rivera',
            planName: 'Growth Tier'
        },
        {
            id: 'INV-2026-002',
            date: '2026-04-23',
            period: '2026-04-23 to 2026-05-23',
            baseCharge: 49.00,
            seatSurcharge: 15.00,
            apiSurcharge: 1.25,
            discountAmount: 0.00,
            taxAmount: 5.38,
            totalAmount: 70.63,
            status: 'Paid',
            paymentRef: 'TXN_98725482',
            email: 'alex.rivera@example.com',
            customerName: 'Alex Rivera',
            planName: 'Growth Tier'
        }
    ],
    auditLogs: [
        { timestamp: '2026-05-23T10:00:00Z', message: 'Demo subscription database initialized', user: 'system' },
        { timestamp: '2026-05-23T11:05:00Z', message: 'Payment method updated', user: 'alex.rivera' }
    ],
    dunningLogs: [
        { timestamp: '2026-03-23T00:01:00Z', type: 'success', message: 'Subscription invoice INV-2026-001 charged successfully.' },
        { timestamp: '2026-04-23T00:01:00Z', type: 'success', message: 'Subscription invoice INV-2026-002 charged successfully.' }
    ]
};

// Global application state object loaded from localStorage or set to defaults
let state = {};

function loadState() {
    try {
        const stored = localStorage.getItem('saas_billing_portal_state');
        if (stored) {
            state = JSON.parse(stored);
        } else {
            state = JSON.parse(JSON.stringify(DEFAULT_STATE));
            saveState();
        }
    } catch (e) {
        console.error('Failed to load state from localStorage', e);
        state = JSON.parse(JSON.stringify(DEFAULT_STATE));
    }
}

function saveState() {
    try {
        localStorage.setItem('saas_billing_portal_state', JSON.stringify(state));
    } catch (e) {
        console.error('Failed to save state to localStorage', e);
    }
}

function resetDatabase() {
    state = JSON.parse(JSON.stringify(DEFAULT_STATE));
    saveState();
    initializeUI();
    logAudit('Demo database reset to default values', 'system');
    alert('Demo data has been reset to defaults.');
}

// Helper to log system events
function logAudit(message, user = 'system') {
    state.auditLogs.unshift({
        timestamp: new Date().toISOString(),
        message,
        user
    });
    // Cap log list to 50 items
    if (state.auditLogs.length > 50) {
        state.auditLogs.pop();
    }
    saveState();
    renderAuditLogs();
}

function logDunning(type, message) {
    state.dunningLogs.unshift({
        timestamp: new Date().toISOString(),
        type,
        message
    });
    saveState();
    renderDunningLogs();
}

// ==========================================
// ROLE AND NAVIGATION ROUTER
// ==========================================

const ROLE_NAV_ITEMS = {
    'customer': [
        { id: 'nav-cust-sub', label: 'Subscription Plan', icon: 'fa-gem', sectionId: 'sec-customer-dashboard' },
        { id: 'nav-cust-pay', label: 'Payment Info', icon: 'fa-credit-card', sectionId: 'sec-customer-payment' },
        { id: 'nav-cust-inv', label: 'Invoice History', icon: 'fa-receipt', sectionId: 'sec-customer-invoices' }
    ],
    'billing-admin': [
        { id: 'nav-admin-ledger', label: 'Transaction Ledger', icon: 'fa-book', sectionId: 'sec-admin-ledger' },
        { id: 'nav-admin-coupons', label: 'Coupons & Promos', icon: 'fa-tags', sectionId: 'sec-admin-coupons' },
        { id: 'nav-admin-dunning', label: 'Dunning & Retries', icon: 'fa-triangle-exclamation', sectionId: 'sec-admin-dunning' }
    ],
    'super-admin': [
        { id: 'nav-super-dash', label: 'Revenue Dashboard', icon: 'fa-chart-pie', sectionId: 'sec-super-dashboard' },
        { id: 'nav-super-plans', label: 'Plans Configurator', icon: 'fa-sliders', sectionId: 'sec-super-plans' },
        { id: 'nav-super-audit', label: 'System Audit Logs', icon: 'fa-shield-halved', sectionId: 'sec-super-audit' }
    ]
};

function switchRole(role) {
    state.activeRole = role;
    
    // Choose default navigation item for the role
    const items = ROLE_NAV_ITEMS[role];
    state.activeNavId = items[0].id;
    
    saveState();
    renderSidebar();
    activateSection(items[0].sectionId);
    
    // Update role tabs visually
    document.querySelectorAll('.role-tab').forEach(tab => {
        tab.classList.toggle('active', tab.getAttribute('data-role') === role);
    });

    // Update avatar tag
    const avatar = document.getElementById('role-avatar');
    const nameDisplay = document.getElementById('role-display-name');
    const tagDisplay = document.getElementById('role-display-tag');

    if (role === 'customer') {
        avatar.innerHTML = '<i class="fa-solid fa-user"></i>';
        nameDisplay.textContent = 'Alex Rivera';
        tagDisplay.textContent = 'Customer Persona';
    } else if (role === 'billing-admin') {
        avatar.innerHTML = '<i class="fa-solid fa-user-shield"></i>';
        nameDisplay.textContent = 'Sarah Connor';
        tagDisplay.textContent = 'Finance Operations';
    } else if (role === 'super-admin') {
        avatar.innerHTML = '<i class="fa-solid fa-crown"></i>';
        nameDisplay.textContent = 'Chief Admin';
        tagDisplay.textContent = 'Owner Workspace';
    }

    // Trigger secondary renders that might depend on active views
    triggerDashboardRenders();
}

function renderSidebar() {
    const sidebarNav = document.getElementById('sidebar-nav');
    sidebarNav.innerHTML = '';
    
    const items = ROLE_NAV_ITEMS[state.activeRole];
    items.forEach(item => {
        const a = document.createElement('a');
        a.className = `nav-item ${item.id === state.activeNavId ? 'active' : ''}`;
        a.id = item.id;
        a.innerHTML = `<i class="fa-solid ${item.icon}"></i> <span>${item.label}</span>`;
        a.addEventListener('click', (e) => {
            e.preventDefault();
            document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
            a.classList.add('active');
            state.activeNavId = item.id;
            saveState();
            activateSection(item.sectionId);
        });
        sidebarNav.appendChild(a);
    });
}

function activateSection(sectionId) {
    document.querySelectorAll('.workspace-section').forEach(sec => {
        sec.classList.remove('active');
    });
    const section = document.getElementById(sectionId);
    if (section) {
        section.classList.add('active');
        
        // Execute section-specific drawing routines
        if (sectionId === 'sec-super-dashboard') {
            renderRevenueDashboard();
        } else if (sectionId === 'sec-customer-dashboard') {
            renderCustomerDashboard();
        } else if (sectionId === 'sec-admin-ledger') {
            renderAdminLedger();
        } else if (sectionId === 'sec-admin-coupons') {
            renderAdminCoupons();
        } else if (sectionId === 'sec-super-plans') {
            renderSuperPlans();
        } else if (sectionId === 'sec-customer-invoices') {
            renderCustomerInvoices();
        } else if (sectionId === 'sec-customer-payment') {
            renderCustomerPaymentView();
        }
    }
}

function triggerDashboardRenders() {
    const activeSectionEl = document.querySelector('.workspace-section.active');
    if (activeSectionEl) {
        activateSection(activeSectionEl.id);
    }
}

// ==========================================
// BILLING CALCULATOR CORE LOGIC
// ==========================================

function getPlanById(planId) {
    return state.plans.find(p => p.id === planId) || state.plans[0];
}

function calculateCurrentCharges(sub = state.customerSubscription) {
    const plan = getPlanById(sub.planId);
    const isAnnual = sub.billingCycle === 'annual';
    
    // Base Subscription Cost
    let basePrice = isAnnual ? (plan.costAnnual / 12) : plan.costMonthly;
    
    // Seats calculation
    let seatSurcharge = 0;
    if (sub.seatsUsed > plan.seats) {
        const extraSeats = sub.seatsUsed - plan.seats;
        seatSurcharge = extraSeats * plan.seatOverage;
    }
    
    // API Transactions Overage
    let apiSurcharge = 0;
    if (sub.apiCallsUsed > plan.apiLimit) {
        const extraCalls = sub.apiCallsUsed - plan.apiLimit;
        apiSurcharge = Math.max(0, (extraCalls / 100) * plan.apiOverage);
    }
    
    // Subtotal before coupon
    const subtotal = basePrice + seatSurcharge + apiSurcharge;
    
    // Discount Calculation
    let discountAmount = 0;
    if (sub.appliedCoupon) {
        const coupon = state.coupons.find(c => c.id === sub.appliedCoupon);
        if (coupon && coupon.status === 'Active') {
            if (coupon.discountType === 'percentage') {
                // Percentage applies only to base subscription fee
                discountAmount = (basePrice * coupon.discountValue) / 100;
            } else if (coupon.discountType === 'fixed') {
                discountAmount = Math.min(basePrice, coupon.discountValue);
            }
        }
    }
    
    // Taxes (Simulated 8.25%)
    const taxableAmount = Math.max(0, subtotal - discountAmount);
    const taxAmount = taxableAmount * 0.0825;
    const totalAmount = taxableAmount + taxAmount;
    
    return {
        basePrice,
        seatSurcharge,
        apiSurcharge,
        discountAmount,
        taxAmount,
        totalAmount: Math.round(totalAmount * 100) / 100
    };
}

// ==========================================
// CUSTOMER PORTAL INTERACTION
// ==========================================

function renderCustomerDashboard() {
    const sub = state.customerSubscription;
    const plan = getPlanById(sub.planId);
    const calcs = calculateCurrentCharges(sub);

    // Update statuses
    const badge = document.getElementById('subscription-status-badge');
    badge.textContent = sub.status;
    badge.className = `badge badge-${sub.status === 'Active' ? 'success' : sub.status === 'Past Due' ? 'warning' : 'danger'}`;

    // Update stats summaries
    document.getElementById('cust-stat-plan').textContent = plan.name;
    document.getElementById('cust-stat-plan-cycle').textContent = `Billed ${sub.billingCycle}`;
    document.getElementById('cust-stat-cost').textContent = `$${calcs.totalAmount.toFixed(2)}`;
    document.getElementById('cust-stat-next-date').textContent = `Renewal: ${sub.nextRenewalDate}`;
    
    // Seats indicator text
    document.getElementById('cust-stat-seats').textContent = `${sub.seatsUsed} / ${plan.seats} Seats`;
    const capacityPercent = Math.min(100, Math.round((sub.seatsUsed / plan.seats) * 100));
    document.getElementById('cust-stat-seats-bar-desc').textContent = `${capacityPercent}% included seats capacity`;

    // Active cycle toggle state switcher
    const cycleSwitch = document.getElementById('billing-cycle-switch');
    cycleSwitch.checked = sub.billingCycle === 'annual';

    // Render interactive plans
    renderAvailablePlansGrid();
    
    // Update Slider inputs values visual labels
    document.getElementById('range-seats').value = sub.seatsUsed;
    document.getElementById('val-seat-count').textContent = `${sub.seatsUsed} Seats`;
    
    document.getElementById('range-api').value = sub.apiCallsUsed;
    document.getElementById('val-api-calls').textContent = `${sub.apiCallsUsed.toLocaleString()} Transactions`;

    // Render Simulator totals panel
    updateBillingSimulatorBreakdown();
}

function renderAvailablePlansGrid() {
    const grid = document.getElementById('customer-plans-grid');
    grid.innerHTML = '';
    
    const sub = state.customerSubscription;
    const isAnnual = sub.billingCycle === 'annual';

    state.plans.forEach(plan => {
        const isCurrent = sub.planId === plan.id;
        const price = isAnnual ? Math.round(plan.costAnnual / 12) : plan.costMonthly;
        
        const card = document.createElement('div');
        card.className = `plan-card ${isCurrent ? 'active-plan' : ''}`;
        
        let pillHtml = '';
        if (isCurrent) {
            pillHtml = `<span class="active-plan-pill">Your Plan</span>`;
        }
        
        let actionBtnHtml = '';
        if (isCurrent) {
            actionBtnHtml = `<button class="btn btn-secondary plan-action-btn" disabled>Current Tier</button>`;
        } else {
            actionBtnHtml = `<button class="btn btn-primary plan-action-btn" onclick="subscribeToPlan('${plan.id}')">Switch Tier</button>`;
        }

        // Features list markup
        let featuresListHtml = '';
        plan.features.forEach(feat => {
            featuresListHtml += `<li><i class="fa-solid fa-circle-check"></i> ${feat}</li>`;
        });
        
        card.innerHTML = `
            ${pillHtml}
            <div>
                <h4 class="plan-name">${plan.name}</h4>
                <div class="plan-price-box">
                    <span class="plan-price">$${price}</span>
                    <span class="plan-cycle">/mo</span>
                </div>
                <ul class="plan-features-list">
                    ${featuresListHtml}
                    <li><i class="fa-solid fa-user-plus"></i> Seats Included: <strong>${plan.seats}</strong></li>
                    <li><i class="fa-solid fa-chart-bar"></i> API Limit: <strong>${(plan.apiLimit/1000)}k/mo</strong></li>
                </ul>
            </div>
            ${actionBtnHtml}
        `;
        grid.appendChild(card);
    });
}

function updateBillingSimulatorBreakdown() {
    const sub = state.customerSubscription;
    const calcs = calculateCurrentCharges(sub);
    
    document.getElementById('summary-base-price').textContent = `$${calcs.basePrice.toFixed(2)}`;
    document.getElementById('summary-seat-surcharge').textContent = `$${calcs.seatSurcharge.toFixed(2)}`;
    document.getElementById('summary-api-surcharge').textContent = `$${calcs.apiSurcharge.toFixed(2)}`;
    
    const discountRow = document.getElementById('summary-discount-row');
    if (sub.appliedCoupon && calcs.discountAmount > 0) {
        discountRow.style.display = 'flex';
        document.getElementById('summary-coupon-label').textContent = sub.appliedCoupon;
        document.getElementById('summary-discount-value').textContent = `-$${calcs.discountAmount.toFixed(2)}`;
    } else {
        discountRow.style.display = 'none';
    }
    
    document.getElementById('summary-total-cost').textContent = `$${calcs.totalAmount.toFixed(2)}`;
}

function subscribeToPlan(planId) {
    const sub = state.customerSubscription;
    const oldPlan = getPlanById(sub.planId);
    const newPlan = getPlanById(planId);

    // If forced declines is ON
    if (state.forcedDeclines) {
        logDunning('error', `Plan transition to ${newPlan.name} failed. User card was DECLINED.`);
        logAudit(`Failed plan transition upgrade attempt to ${newPlan.name} (Card Declined)`, 'alex.rivera');
        sub.status = 'Past Due';
        saveState();
        renderCustomerDashboard();
        alert('Card Charge Declined! Please review card details under Payment Info.');
        return;
    }

    // Execute card simulation payment
    sub.planId = planId;
    sub.status = 'Active';

    // Reset usage limits optionally if downgrading
    if (sub.seatsUsed < newPlan.seats) {
        // Keep seats same
    }
    
    // Generate new billing cycle invoice item
    const calcs = calculateCurrentCharges(sub);
    const nextInvoiceId = `INV-2026-00${state.invoices.length + 1}`;
    
    const invoice = {
        id: nextInvoiceId,
        date: new Date().toISOString().split('T')[0],
        period: `${new Date().toISOString().split('T')[0]} to ${sub.nextRenewalDate}`,
        baseCharge: calcs.basePrice,
        seatSurcharge: calcs.seatSurcharge,
        apiSurcharge: calcs.apiSurcharge,
        discountAmount: calcs.discountAmount,
        taxAmount: calcs.taxAmount,
        totalAmount: calcs.totalAmount,
        status: 'Paid',
        paymentRef: `TXN_${Math.floor(10000000 + Math.random() * 90000000)}`,
        email: 'alex.rivera@example.com',
        customerName: 'Alex Rivera',
        planName: newPlan.name
    };
    
    state.invoices.unshift(invoice);
    logAudit(`Upgraded subscription tier from ${oldPlan.name} to ${newPlan.name}`, 'alex.rivera');
    logDunning('success', `Charged subscription upgrade invoice ${nextInvoiceId} successfully.`);
    
    saveState();
    renderCustomerDashboard();
    alert(`Success! Subscribed to ${newPlan.name} tier.`);
}

function renderCustomerPaymentView() {
    const sub = state.customerSubscription;
    
    // Visual preview card update
    document.getElementById('card-display-number').textContent = sub.cardDetails.number;
    document.getElementById('card-display-name-text').textContent = sub.cardDetails.holder.toUpperCase();
    document.getElementById('card-display-expiry').textContent = sub.cardDetails.expiry;

    // Detect card provider
    const cardIcon = document.getElementById('card-type-icon');
    const firstDigit = sub.cardDetails.number.replace(/\D/g, '')[0];
    if (firstDigit === '4') {
        cardIcon.innerHTML = '<i class="fa-brands fa-cc-visa"></i>';
    } else if (firstDigit === '5') {
        cardIcon.innerHTML = '<i class="fa-brands fa-cc-mastercard"></i>';
    } else if (firstDigit === '3') {
        cardIcon.innerHTML = '<i class="fa-brands fa-cc-amex"></i>';
    } else {
        cardIcon.innerHTML = '<i class="fa-solid fa-credit-card"></i>';
    }

    // Dynamic Coupon Display
    const couponBox = document.getElementById('active-coupon-display');
    if (sub.appliedCoupon) {
        couponBox.style.display = 'flex';
        const coupon = state.coupons.find(c => c.id === sub.appliedCoupon);
        document.getElementById('active-coupon-badge').textContent = sub.appliedCoupon;
        document.getElementById('active-coupon-desc').textContent = coupon ? coupon.desc : 'Discount active';
    } else {
        couponBox.style.display = 'none';
    }
}

function renderCustomerInvoices() {
    const tbody = document.querySelector('#customer-invoices-table tbody');
    tbody.innerHTML = '';
    
    state.invoices.forEach(inv => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${inv.id}</strong></td>
            <td>${inv.date}</td>
            <td><small>${inv.period}</small></td>
            <td>$${inv.baseCharge.toFixed(2)}</td>
            <td>$${(inv.seatSurcharge + inv.apiSurcharge).toFixed(2)}</td>
            <td><strong>$${inv.totalAmount.toFixed(2)}</strong></td>
            <td><span class="badge badge-${inv.status === 'Paid' ? 'success' : inv.status === 'Refunded' ? 'warning' : 'danger'}">${inv.status}</span></td>
            <td>
                <button class="btn btn-secondary btn-sm" onclick="openInvoicePDF('${inv.id}')">
                    <i class="fa-solid fa-file-pdf"></i> View
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// ==========================================
// INVOICE DYNAMIC PDF RENDERER (MODAL)
// ==========================================

function openInvoicePDF(invoiceId) {
    const inv = state.invoices.find(i => i.id === invoiceId);
    if (!inv) return;
    
    // Fill PDF views template
    document.getElementById('pdf-invoice-number').textContent = inv.id;
    document.getElementById('pdf-invoice-date').textContent = inv.date;
    
    const statusPill = document.getElementById('pdf-invoice-status');
    statusPill.textContent = inv.status;
    statusPill.className = `badge badge-${inv.status === 'Paid' ? 'success' : inv.status === 'Refunded' ? 'warning' : 'danger'}`;
    
    document.getElementById('pdf-billing-name').textContent = inv.customerName;
    document.getElementById('pdf-billing-email').textContent = inv.email;
    document.getElementById('pdf-payment-method').textContent = `Simulated Payment (${inv.paymentRef})`;
    document.getElementById('pdf-payment-ref').textContent = inv.paymentRef;

    // Compile items rows list
    const itemsTbody = document.getElementById('pdf-invoice-items');
    itemsTbody.innerHTML = `
        <tr>
            <td><strong>${inv.planName} Base Fee</strong><br><small>Service subscription charge</small></td>
            <td class="text-right">1</td>
            <td class="text-right">$${inv.baseCharge.toFixed(2)}</td>
            <td class="text-right">$${inv.baseCharge.toFixed(2)}</td>
        </tr>
    `;

    if (inv.seatSurcharge > 0) {
        itemsTbody.innerHTML += `
            <tr>
                <td><strong>Additional Seat Overage</strong><br><small>Surcharge for members capacity over plan inclusions</small></td>
                <td class="text-right">Seat Delta</td>
                <td class="text-right">Metered</td>
                <td class="text-right">$${inv.seatSurcharge.toFixed(2)}</td>
            </tr>
        `;
    }

    if (inv.apiSurcharge > 0) {
        itemsTbody.innerHTML += `
            <tr>
                <td><strong>API Call Overage Charges</strong><br><small>Usage-based metered execution cycles</small></td>
                <td class="text-right">Calls Delta</td>
                <td class="text-right">Metered</td>
                <td class="text-right">$${inv.apiSurcharge.toFixed(2)}</td>
            </tr>
        `;
    }

    // Totals calculations
    const subtotal = inv.baseCharge + inv.seatSurcharge + inv.apiSurcharge;
    document.getElementById('pdf-subtotal').textContent = `$${subtotal.toFixed(2)}`;
    
    const discountRow = document.getElementById('pdf-discount-row');
    if (inv.discountAmount > 0) {
        discountRow.style.display = 'flex';
        document.getElementById('pdf-discount-label').textContent = 'Applied Code';
        document.getElementById('pdf-discount-value').textContent = `-$${inv.discountAmount.toFixed(2)}`;
    } else {
        discountRow.style.display = 'none';
    }
    
    document.getElementById('pdf-tax').textContent = `$${inv.taxAmount.toFixed(2)}`;
    document.getElementById('pdf-total').textContent = `$${inv.totalAmount.toFixed(2)}`;
    
    // Open backdrop
    document.getElementById('invoice-modal').classList.add('open');
}

// ==========================================
// BILLING OPERATIONS ADMIN ACTIONS
// ==========================================

function renderAdminLedger() {
    const tbody = document.querySelector('#admin-ledger-table tbody');
    tbody.innerHTML = '';

    const filterVal = document.getElementById('ledger-status-filter').value;
    const query = document.getElementById('ledger-search').value.toLowerCase();

    state.invoices.forEach(inv => {
        // Apply filter constraints
        if (filterVal !== 'all' && inv.status !== filterVal) return;
        
        // Apply search queries constraints
        const matchSearch = inv.id.toLowerCase().includes(query) ||
                            inv.customerName.toLowerCase().includes(query) ||
                            inv.email.toLowerCase().includes(query) ||
                            inv.planName.toLowerCase().includes(query);
        if (!matchSearch) return;

        const tr = document.createElement('tr');
        
        // Show Refund buttons only if status is Paid
        let actionsHtml = `<button class="btn btn-secondary btn-sm" onclick="openInvoicePDF('${inv.id}')"><i class="fa-solid fa-file-pdf"></i> Receipt</button>`;
        if (inv.status === 'Paid') {
            actionsHtml += ` <button class="btn btn-warning btn-sm" onclick="refundInvoice('${inv.id}')"><i class="fa-solid fa-rotate-left"></i> Refund</button>`;
        }

        tr.innerHTML = `
            <td><strong>${inv.id}</strong></td>
            <td>${inv.customerName}</td>
            <td><small>${inv.email}</small></td>
            <td>${inv.date}</td>
            <td>
                <small>Plan base: $${inv.baseCharge.toFixed(2)}<br>Usage: $${(inv.seatSurcharge + inv.apiSurcharge).toFixed(2)}</small>
            </td>
            <td><strong>$${inv.totalAmount.toFixed(2)}</strong></td>
            <td><span class="badge badge-${inv.status === 'Paid' ? 'success' : inv.status === 'Refunded' ? 'warning' : 'danger'}">${inv.status}</span></td>
            <td>${actionsHtml}</td>
        `;
        tbody.appendChild(tr);
    });
}

function refundInvoice(invoiceId) {
    if (!confirm(`Are you sure you want to approve refund for ${invoiceId}?`)) return;

    const inv = state.invoices.find(i => i.id === invoiceId);
    if (inv && inv.status === 'Paid') {
        inv.status = 'Refunded';
        
        // Recalculate and update MRR graphs dynamically by updating global records
        logAudit(`Issued transaction refund for invoice reference: ${invoiceId}`, 'sarah.connor');
        logDunning('warning', `Refund approved and disbursed for ${invoiceId} ($${inv.totalAmount.toFixed(2)}).`);
        
        saveState();
        renderAdminLedger();
        alert(`Invoice ${invoiceId} has been successfully refunded.`);
    }
}

function renderAdminCoupons() {
    const tbody = document.querySelector('#admin-coupons-table tbody');
    tbody.innerHTML = '';
    
    state.coupons.forEach(c => {
        const tr = document.createElement('tr');
        const detailText = c.discountType === 'percentage' ? `${c.discountValue}% Off` : `$${c.discountValue} Off`;
        
        tr.innerHTML = `
            <td><span class="coupon-badge" style="background-color: var(--primary-color); color: white; padding: 3px 8px; border-radius: 6px; font-weight: 700;">${c.id}</span></td>
            <td><strong>${detailText}</strong></td>
            <td>${c.desc}</td>
            <td>${c.redemptions} users</td>
            <td><span class="badge badge-${c.status === 'Active' ? 'success' : 'danger'}">${c.status}</span></td>
            <td>
                <button class="btn btn-danger btn-sm" onclick="toggleCouponStatus('${c.id}')">
                    ${c.status === 'Active' ? 'Deactivate' : 'Activate'}
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function toggleCouponStatus(couponId) {
    const coupon = state.coupons.find(c => c.id === couponId);
    if (coupon) {
        coupon.status = coupon.status === 'Active' ? 'Inactive' : 'Active';
        logAudit(`Coupon ${couponId} status changed to ${coupon.status}`, 'sarah.connor');
        saveState();
        renderAdminCoupons();
    }
}

// ==========================================
// DUNNING FAILURES RETRY MANAGER
// ==========================================

function renderDunningLogs() {
    const box = document.getElementById('dunning-logs');
    box.innerHTML = '';
    
    state.dunningLogs.forEach(log => {
        const div = document.createElement('div');
        div.className = `dunning-log-alert ${log.type}`;
        
        const dateFormatted = new Date(log.timestamp).toLocaleTimeString();
        div.innerHTML = `
            <span class="log-time">${dateFormatted}</span>
            <span class="log-desc">${log.message}</span>
        `;
        box.appendChild(div);
    });
}

function triggerFailedCycleRun() {
    const sub = state.customerSubscription;
    const plan = getPlanById(sub.planId);
    
    if (state.forcedDeclines) {
        logDunning('error', `Failed automatic subscription renewal for Alex Rivera (Growth Plan). Visa ending 4242 was DECLINED by bank.`);
        logAudit(`Dunning Event: Automated card transaction renewal failed (decline response code).`, 'system');
        sub.status = 'Past Due';
        saveState();
        triggerDashboardRenders();
        alert('Simulated Billing Run Completed: Visa ending 4242 declined renewal charge.');
    } else {
        // Process standard automatic renewal successfully
        const calcs = calculateCurrentCharges(sub);
        const nextInvoiceId = `INV-2026-00${state.invoices.length + 1}`;
        
        const invoice = {
            id: nextInvoiceId,
            date: new Date().toISOString().split('T')[0],
            period: `Renewal next cycle`,
            baseCharge: calcs.basePrice,
            seatSurcharge: calcs.seatSurcharge,
            apiSurcharge: calcs.apiSurcharge,
            discountAmount: calcs.discountAmount,
            taxAmount: calcs.taxAmount,
            totalAmount: calcs.totalAmount,
            status: 'Paid',
            paymentRef: `TXN_${Math.floor(10000000 + Math.random() * 90000000)}`,
            email: 'alex.rivera@example.com',
            customerName: 'Alex Rivera',
            planName: plan.name
        };
        
        state.invoices.unshift(invoice);
        sub.status = 'Active';
        logDunning('success', `Automated reconciliation successful. charged invoice ${nextInvoiceId}.`);
        logAudit(`Renewed customer subscription automatically`, 'system');
        saveState();
        triggerDashboardRenders();
        alert('Simulated Billing Run Completed: Card charged successfully.');
    }
}

// ==========================================
// SUPER ADMIN EXECUTIVE METRICS & CHARTS
// ==========================================

function renderRevenueDashboard() {
    // Calculate global MRR/ARR totals based on database subscriptions + seed accounts metrics
    let baseMRR = 7500.00; // Seed MRR for base
    
    // Add current active customer contribution to aggregate stats
    const sub = state.customerSubscription;
    if (sub.status === 'Active') {
        const calcs = calculateCurrentCharges(sub);
        baseMRR += calcs.totalAmount;
    }
    
    document.getElementById('admin-stat-mrr').textContent = `$${baseMRR.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    
    const activeSubscribersCount = sub.status === 'Active' ? 143 : 142;
    document.getElementById('admin-stat-users').textContent = `${activeSubscribersCount + 10} accounts`;
    document.getElementById('admin-stat-active-ratio').textContent = `${activeSubscribersCount} active subscriptions`;

    // Redraw SVG charts
    drawSVGCharts(baseMRR);
}

function drawSVGCharts(currentMRR) {
    // 1. Line Growth Chart
    const lineChart = document.getElementById('mrr-growth-chart');
    lineChart.innerHTML = '';
    
    // Mock growth historical sequence
    const dataPoints = [4200, 4900, 5800, 6100, 7200, currentMRR];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];

    const width = 600;
    const height = 220;
    const paddingLeft = 60;
    const paddingBottom = 40;
    const chartWidth = width - paddingLeft - 20;
    const chartHeight = height - paddingBottom - 20;

    const maxVal = Math.max(...dataPoints) * 1.15;
    const minVal = Math.min(...dataPoints) * 0.85;

    // Draw Grid Lines & Axes Labels
    let axisYHtml = '';
    const ticks = 4;
    for (let i = 0; i <= ticks; i++) {
        const yVal = minVal + ((maxVal - minVal) / ticks) * i;
        const yPos = height - paddingBottom - (chartHeight / ticks) * i;
        axisYHtml += `
            <line x1="${paddingLeft}" y1="${yPos}" x2="${width - 20}" y2="${yPos}" stroke="var(--border-color)" stroke-dasharray="3,3" />
            <text x="${paddingLeft - 10}" y="${yPos + 4}" fill="var(--text-secondary)" font-size="10" text-anchor="end">$${Math.round(yVal)}</text>
        `;
    }

    // Parse plot points coordinates
    let pathD = '';
    let circlesHtml = '';
    let labelsXHtml = '';

    dataPoints.forEach((val, idx) => {
        const xPos = paddingLeft + (chartWidth / (dataPoints.length - 1)) * idx;
        const yPos = height - paddingBottom - ((val - minVal) / (maxVal - minVal)) * chartHeight;
        
        if (idx === 0) {
            pathD += `M ${xPos} ${yPos}`;
        } else {
            pathD += ` L ${xPos} ${yPos}`;
        }

        circlesHtml += `
            <circle cx="${xPos}" cy="${yPos}" r="5" fill="var(--primary-color)" stroke="var(--bg-secondary)" stroke-width="2" />
            <text x="${xPos}" y="${yPos - 10}" fill="var(--text-primary)" font-size="9" text-anchor="middle" font-weight="700">$${Math.round(val)}</text>
        `;

        labelsXHtml += `
            <text x="${xPos}" y="${height - 15}" fill="var(--text-secondary)" font-size="11" text-anchor="middle" font-weight="600">${months[idx]}</text>
        `;
    });

    lineChart.innerHTML = `
        ${axisYHtml}
        <path d="${pathD}" fill="none" stroke="var(--primary-color)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
        ${circlesHtml}
        ${labelsXHtml}
    `;

    // 2. Pie Chart (Plan Distribution)
    const pieChart = document.getElementById('plan-pie-chart');
    pieChart.innerHTML = '';
    const legendBox = document.getElementById('pie-legend');
    legendBox.innerHTML = '';

    // Calculate mock count distribution dynamically
    const sub = state.customerSubscription;
    const planCounts = {
        'Free Tier': 32,
        'Starter Tier': 54,
        'Growth Tier': sub.status === 'Active' && sub.planId === 'growth' ? 41 : 40,
        'Enterprise Tier': sub.status === 'Active' && sub.planId === 'enterprise' ? 16 : 15
    };
    
    // Add dynamically the active tier if it is other
    if (sub.status === 'Active' && !['free', 'starter', 'growth', 'enterprise'].includes(sub.planId)) {
        const activePlan = getPlanById(sub.planId);
        planCounts[activePlan.name] = 1;
    }

    const totalSubs = Object.values(planCounts).reduce((a, b) => a + b, 0);
    const colorsList = ['#9ca3af', '#3b82f6', '#6366f1', '#10b981', '#f59e0b'];
    
    let cumAngle = 0;
    let colorIdx = 0;

    Object.entries(planCounts).forEach(([name, count]) => {
        const color = colorsList[colorIdx % colorsList.length];
        const percent = (count / totalSubs);
        const angle = percent * 360;

        // Draw Pie slice path
        const radStart = (cumAngle - 90) * Math.PI / 180;
        const radEnd = (cumAngle + angle - 90) * Math.PI / 180;

        const x1 = 100 + 80 * Math.cos(radStart);
        const y1 = 100 + 80 * Math.sin(radStart);
        const x2 = 100 + 80 * Math.cos(radEnd);
        const y2 = 100 + 80 * Math.sin(radEnd);

        const largeArc = angle > 180 ? 1 : 0;

        const pathDef = `
            M 100 100
            L ${x1} ${y1}
            A 80 80 0 ${largeArc} 1 ${x2} ${y2}
            Z
        `;

        pieChart.innerHTML += `<path d="${pathDef}" fill="${color}" stroke="var(--bg-secondary)" stroke-width="2" />`;

        // Render Legend Item
        legendBox.innerHTML += `
            <div class="legend-item">
                <div class="legend-color" style="background-color: ${color}"></div>
                <span>${name} (${Math.round(percent * 100)}%)</span>
            </div>
        `;

        cumAngle += angle;
        colorIdx++;
    });
}

function renderSuperPlans() {
    const tbody = document.querySelector('#super-plans-table tbody');
    tbody.innerHTML = '';

    state.plans.forEach(plan => {
        const tr = document.createElement('tr');
        
        tr.innerHTML = `
            <td><strong>${plan.name}</strong></td>
            <td>$${plan.costMonthly.toFixed(2)}/mo</td>
            <td>$${plan.costAnnual.toFixed(2)}/yr</td>
            <td>${plan.seats} users</td>
            <td>${plan.apiLimit.toLocaleString()} limits</td>
            <td>
                <small>Seats: $${plan.seatOverage}/ea<br>API: $${plan.apiOverage} per 100</small>
            </td>
            <td><span class="badge badge-success">Active</span></td>
            <td>
                <button class="btn btn-secondary btn-sm" onclick="editPlanForm('${plan.id}')">
                    <i class="fa-solid fa-pen-to-square"></i> Edit
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function renderAuditLogs() {
    const container = document.getElementById('audit-log-timeline');
    if (!container) return;
    
    container.innerHTML = '';
    state.auditLogs.forEach(log => {
        const row = document.createElement('div');
        row.className = 'audit-row';
        
        const timestampFormatted = new Date(log.timestamp).toLocaleString();
        
        row.innerHTML = `
            <span class="audit-time">${timestampFormatted}</span>
            <span class="audit-message">${log.message}</span>
            <span class="audit-user">@${log.user}</span>
        `;
        container.appendChild(row);
    });
}

// ==========================================
// SUPER ADMIN PLAN CREATION & SAVING
// ==========================================

function editPlanForm(planId) {
    const plan = getPlanById(planId);
    if (!plan) return;

    document.getElementById('edit-plan-id').value = plan.id;
    document.getElementById('plan-name-input').value = plan.name;
    document.getElementById('plan-cost-mo-input').value = plan.costMonthly;
    document.getElementById('plan-cost-yr-input').value = plan.costAnnual;
    document.getElementById('plan-seats-input').value = plan.seats;
    document.getElementById('plan-api-input').value = plan.apiLimit;
    document.getElementById('plan-seat-overage-input').value = plan.seatOverage;
    document.getElementById('plan-api-overage-input').value = plan.apiOverage;
    document.getElementById('plan-features-input').value = plan.features.join(', ');

    document.getElementById('plan-modal').classList.add('open');
}

function savePricingPlan(e) {
    e.preventDefault();
    
    const planId = document.getElementById('edit-plan-id').value;
    const name = document.getElementById('plan-name-input').value;
    const costMonthly = parseFloat(document.getElementById('plan-cost-mo-input').value);
    const costAnnual = parseFloat(document.getElementById('plan-cost-yr-input').value);
    const seats = parseInt(document.getElementById('plan-seats-input').value);
    const apiLimit = parseInt(document.getElementById('plan-api-input').value);
    const seatOverage = parseFloat(document.getElementById('plan-seat-overage-input').value);
    const apiOverage = parseFloat(document.getElementById('plan-api-overage-input').value);
    const featuresRaw = document.getElementById('plan-features-input').value;
    const features = featuresRaw.split(',').map(s => s.trim()).filter(Boolean);

    if (planId) {
        // Edit existing plan
        const plan = state.plans.find(p => p.id === planId);
        if (plan) {
            plan.name = name;
            plan.costMonthly = costMonthly;
            plan.costAnnual = costAnnual;
            plan.seats = seats;
            plan.apiLimit = apiLimit;
            plan.seatOverage = seatOverage;
            plan.apiOverage = apiOverage;
            plan.features = features;
            
            logAudit(`Modified platform pricing plan: ${name}`, 'chief.admin');
        }
    } else {
        // Create new plan
        const newId = name.toLowerCase().replace(/[^a-z0-9]/g, '-');
        state.plans.push({
            id: newId,
            name,
            costMonthly,
            costAnnual,
            seats,
            apiLimit,
            seatOverage,
            apiOverage,
            features
        });
        
        logAudit(`Created brand new platform pricing plan: ${name}`, 'chief.admin');
    }

    saveState();
    document.getElementById('plan-modal').classList.remove('open');
    renderSuperPlans();
    triggerDashboardRenders();
    alert('Plan settings successfully saved!');
}

// ==========================================
// EVENT LISTENERS & SETUP
// ==========================================

function initializeUI() {
    loadState();
    
    // Initial UI switchers setup
    switchRole(state.activeRole);
    
    // Toggle theme state visually
    document.documentElement.setAttribute('data-theme', state.theme);

    // Initial triggers for logs
    renderAuditLogs();
    renderDunningLogs();
}

document.addEventListener('DOMContentLoaded', () => {
    initializeUI();

    // Event listener: Reset button
    document.getElementById('reset-db-btn').addEventListener('click', resetDatabase);

    // Event listener: Role selection switch tabs
    document.querySelectorAll('.role-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            switchRole(tab.getAttribute('data-role'));
        });
    });

    // Event listener: Theme Toggle click
    document.getElementById('theme-toggle').addEventListener('click', () => {
        state.theme = state.theme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', state.theme);
        saveState();
    });

    // Event listener: Customer Monthly/Annual billing cycle switch
    document.getElementById('billing-cycle-switch').addEventListener('change', (e) => {
        const sub = state.customerSubscription;
        sub.billingCycle = e.target.checked ? 'annual' : 'monthly';
        logAudit(`Switched subscription billing cycle frequency to: ${sub.billingCycle}`, 'alex.rivera');
        saveState();
        renderCustomerDashboard();
    });

    // Event listener: Usage Simulator inputs sliders
    document.getElementById('range-seats').addEventListener('input', (e) => {
        const seatsVal = parseInt(e.target.value);
        document.getElementById('val-seat-count').textContent = `${seatsVal} Seats`;
        
        state.customerSubscription.seatsUsed = seatsVal;
        updateBillingSimulatorBreakdown();
    });

    document.getElementById('range-seats').addEventListener('change', () => {
        saveState();
        // Record in audit log that seats changed
        logAudit(`Updated active workspace membership to ${state.customerSubscription.seatsUsed} seats`, 'alex.rivera');
        triggerDashboardRenders();
    });

    document.getElementById('range-api').addEventListener('input', (e) => {
        const apiVal = parseInt(e.target.value);
        document.getElementById('val-api-calls').textContent = `${apiVal.toLocaleString()} Transactions`;
        
        state.customerSubscription.apiCallsUsed = apiVal;
        updateBillingSimulatorBreakdown();
    });

    document.getElementById('range-api').addEventListener('change', () => {
        saveState();
        triggerDashboardRenders();
    });

    // Event listener: Checkout Card details update Form
    document.getElementById('card-form').addEventListener('submit', (e) => {
        e.preventDefault();
        
        const sub = state.customerSubscription;
        sub.cardDetails.holder = document.getElementById('card-holder-input').value;
        sub.cardDetails.number = document.getElementById('card-number-input').value;
        sub.cardDetails.expiry = document.getElementById('card-expiry-input').value;
        
        logAudit('Credit card billing details updated by customer', 'alex.rivera');
        logDunning('success', 'Customer credit card information replaced successfully.');
        
        saveState();
        renderCustomerPaymentView();
        alert('Card updated successfully!');
    });

    // Event listener: Coupon Code application click
    document.getElementById('btn-apply-coupon').addEventListener('click', () => {
        const inputVal = document.getElementById('coupon-code-input').value.toUpperCase().trim();
        const feedback = document.getElementById('coupon-feedback');
        
        if (!inputVal) return;

        const coupon = state.coupons.find(c => c.id === inputVal);
        if (coupon) {
            if (coupon.status !== 'Active') {
                feedback.className = 'feedback-msg text-danger';
                feedback.textContent = 'This coupon has been deactivated.';
                return;
            }

            state.customerSubscription.appliedCoupon = coupon.id;
            coupon.redemptions++;
            
            feedback.className = 'feedback-msg text-success';
            feedback.textContent = `Coupon applied: ${coupon.desc}`;
            
            logAudit(`Applied promo coupon code: ${coupon.id}`, 'alex.rivera');
            saveState();
            renderCustomerPaymentView();
            renderCustomerDashboard();
        } else {
            feedback.className = 'feedback-msg text-danger';
            feedback.textContent = 'Invalid promo coupon code.';
        }
    });

    // Event listener: Remove Coupon Code click
    document.getElementById('btn-remove-coupon').addEventListener('click', () => {
        const sub = state.customerSubscription;
        if (sub.appliedCoupon) {
            const couponId = sub.appliedCoupon;
            sub.appliedCoupon = null;
            
            document.getElementById('coupon-code-input').value = '';
            document.getElementById('coupon-feedback').textContent = '';
            
            logAudit(`Removed coupon discount code: ${couponId}`, 'alex.rivera');
            saveState();
            renderCustomerPaymentView();
            renderCustomerDashboard();
        }
    });

    // Event listener: Modals Close Buttons clicks
    document.getElementById('btn-close-invoice').addEventListener('click', () => {
        document.getElementById('invoice-modal').classList.remove('open');
    });

    document.getElementById('btn-close-plan-modal').addEventListener('click', () => {
        document.getElementById('plan-modal').classList.remove('open');
    });

    document.getElementById('btn-cancel-plan-modal').addEventListener('click', () => {
        document.getElementById('plan-modal').classList.remove('open');
    });

    // Event listener: Open plan configuration creation modal
    document.getElementById('btn-open-plan-modal').addEventListener('click', () => {
        document.getElementById('edit-plan-id').value = '';
        document.getElementById('plan-editor-form').reset();
        document.getElementById('plan-modal').classList.add('open');
    });

    // Event listener: Save plan configurations changes Form
    document.getElementById('plan-editor-form').addEventListener('submit', savePricingPlan);

    // Event listener: Admin ledger search box
    document.getElementById('ledger-search').addEventListener('input', renderAdminLedger);
    document.getElementById('ledger-status-filter').addEventListener('change', renderAdminLedger);

    // Event listener: Add coupon configuration form submit
    document.getElementById('coupon-creator-form').addEventListener('submit', (e) => {
        e.preventDefault();
        
        const code = document.getElementById('new-coupon-code').value.toUpperCase().trim();
        const type = document.getElementById('new-coupon-type').value;
        const val = parseFloat(document.getElementById('new-coupon-value').value);
        const desc = document.getElementById('new-coupon-desc').value;

        // Check duplicates
        if (state.coupons.some(c => c.id === code)) {
            alert('A coupon code with this label already exists!');
            return;
        }

        state.coupons.push({
            id: code,
            discountType: type,
            discountValue: val,
            desc,
            redemptions: 0,
            status: 'Active'
        });

        logAudit(`Created promotional coupon discount: ${code}`, 'sarah.connor');
        saveState();
        renderAdminCoupons();
        
        document.getElementById('coupon-creator-form').reset();
        alert(`Success! Created coupon voucher: ${code}`);
    });

    // Event listener: Force declines toggling switch
    const forceDeclineBtn = document.getElementById('btn-force-decline');
    const statusVal = document.getElementById('decline-status-val');
    
    forceDeclineBtn.addEventListener('click', () => {
        state.forcedDeclines = !state.forcedDeclines;
        statusVal.textContent = state.forcedDeclines ? 'ON' : 'OFF';
        forceDeclineBtn.className = state.forcedDeclines ? 'btn btn-danger btn-block' : 'btn btn-warning btn-block';
        logAudit(`Forced billing credit card transaction declines simulation toggled: ${state.forcedDeclines ? 'ENABLED' : 'DISABLED'}`, 'sarah.connor');
        saveState();
    });

    // Set initial toggle style
    statusVal.textContent = state.forcedDeclines ? 'ON' : 'OFF';
    forceDeclineBtn.className = state.forcedDeclines ? 'btn btn-danger btn-block' : 'btn btn-warning btn-block';

    // Event listener: Trigger billing run simulation reconciliation
    document.getElementById('btn-trigger-dunning-run').addEventListener('click', triggerFailedCycleRun);

    // Event listener: Super Admin Audit Log timeline clear
    document.getElementById('btn-clear-audit').addEventListener('click', () => {
        if (!confirm('Are you sure you want to clear system logs histories?')) return;
        state.auditLogs = [];
        logAudit('Platform system logs audit ledger cleared manually', 'chief.admin');
        renderAuditLogs();
    });
});
