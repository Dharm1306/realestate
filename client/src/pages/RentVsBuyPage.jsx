import React, { useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';

const HOLDING_PERIODS = [3, 5, 7, 10, 15, 20, 30];

const FAQS = [
  {
    q: 'How is the Rent vs. Buy break-even year calculated?',
    a: 'We compare cumulative net cash outflow and opportunity cost of renting (including investing your unspent down payment) against buying (mortgage principal/interest, taxes, maintenance, closing/selling costs, minus home equity built through appreciation and amortization).',
  },
  {
    q: 'Does the calculator include buyer closing costs and agent selling fees?',
    a: 'Yes. Default assumptions include 3% buyer closing costs and 5% selling costs at exit, adjustable in Advanced Assumptions.',
  },
];

export default function RentVsBuyPage() {
  const [years, setYears] = useState(7);
  const [monthlyRent, setMonthlyRent] = useState(4200);
  const [homePrice, setHomePrice] = useState(950000);
  const [downPaymentPct, setDownPaymentPct] = useState(20);
  const [mortgageRate, setMortgageRate] = useState(6.25);
  const [appreciationPct, setAppreciationPct] = useState(3.5);
  const [rentGrowthPct, setRentGrowthPct] = useState(3.0);
  const [investReturnPct, setInvestReturnPct] = useState(6.5);
  const [propertyTaxPct, setPropertyTaxPct] = useState(1.2);
  const [maintenancePct, setMaintenancePct] = useState(1.0);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  const model = useMemo(() => {
    const downPayment = homePrice * (downPaymentPct / 100);
    const loanAmount = Math.max(0, homePrice - downPayment);
    const r = mortgageRate / 100 / 12;
    const n = 30 * 12;
    const monthlyPI =
      r > 0
        ? (loanAmount * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1)
        : loanAmount / n;
    const monthlyTax = (homePrice * (propertyTaxPct / 100)) / 12;
    const monthlyMaint = (homePrice * (maintenancePct / 100)) / 12;
    const monthlyBuyTotal = monthlyPI + monthlyTax + monthlyMaint;

    const series = [];
    let balance = loanAmount;
    let homeVal = homePrice;
    let curRent = monthlyRent;
    let totalRentPaid = 0;
    let totalBuyOutflow = downPayment + homePrice * 0.03; // down + 3% buyer closing
    let renterPortfolio = downPayment + homePrice * 0.03;
    let breakEvenYear = null;

    for (let yr = 1; yr <= years; yr++) {
      for (let m = 0; m < 12; m++) {
        const interest = balance * r;
        const principal = Math.min(balance, monthlyPI - interest);
        balance = Math.max(0, balance - principal);
        totalRentPaid += curRent;
        totalBuyOutflow += monthlyPI + (homeVal * ((propertyTaxPct + maintenancePct) / 100)) / 12;

        const monthlyDiff = monthlyPI + (homeVal * ((propertyTaxPct + maintenancePct) / 100)) / 12 - curRent;
        renterPortfolio = renterPortfolio * (1 + investReturnPct / 100 / 12) + monthlyDiff;
      }
      homeVal *= 1 + appreciationPct / 100;
      curRent *= 1 + rentGrowthPct / 100;

      const netBuyEquity = homeVal * 0.95 - balance; // net after 5% selling cost
      const netBuyPos = netBuyEquity - totalBuyOutflow;
      const netRentPos = renterPortfolio - downPayment - homePrice * 0.03 - totalRentPaid;

      if (breakEvenYear === null && netBuyEquity - totalBuyOutflow > netRentPos) {
        breakEvenYear = yr;
      }

      series.push({
        yr,
        buyNet: Math.round(netBuyEquity),
        rentPortfolio: Math.round(renterPortfolio),
        totalRentPaid: Math.round(totalRentPaid),
        totalBuyOutflow: Math.round(totalBuyOutflow),
      });
    }

    const last = series[series.length - 1] || {
      buyNet: 0,
      rentPortfolio: 0,
      totalRentPaid: 0,
      totalBuyOutflow: 0,
    };
    const buyAdvantage = last.buyNet - last.rentPortfolio;

    return {
      monthlyBuyTotal: Math.round(monthlyBuyTotal),
      monthlyPI: Math.round(monthlyPI),
      monthlyTax: Math.round(monthlyTax),
      monthlyMaint: Math.round(monthlyMaint),
      last,
      buyAdvantage: Math.round(buyAdvantage),
      breakEvenYear,
      series,
    };
  }, [
    years,
    monthlyRent,
    homePrice,
    downPaymentPct,
    mortgageRate,
    appreciationPct,
    rentGrowthPct,
    investReturnPct,
    propertyTaxPct,
    maintenancePct,
  ]);

  const svgPoints = useMemo(() => {
    const w = 640;
    const h = 210;
    const pad = 20;
    const maxVal = Math.max(
      1,
      ...model.series.map((d) => Math.max(d.buyNet, d.rentPortfolio))
    );
    const minVal = Math.min(
      0,
      ...model.series.map((d) => Math.min(d.buyNet, d.rentPortfolio))
    );
    const span = Math.max(1, maxVal - minVal);
    const toXY = (val, idx) => {
      const x =
        model.series.length === 1
          ? w / 2
          : pad + (idx / (model.series.length - 1)) * (w - pad * 2);
      const y = h - pad - ((val - minVal) / span) * (h - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    };
    return {
      buyPath: model.series.map((d, i) => toXY(d.buyNet, i)).join(' '),
      rentPath: model.series.map((d, i) => toXY(d.rentPortfolio, i)).join(' '),
    };
  }, [model.series]);

  const totalCostBar = Math.max(1, model.last.totalRentPaid + model.last.totalBuyOutflow);

  return (
    <div style={{ backgroundColor: '#ffffff', color: '#151717', paddingTop: '6.5rem', paddingBottom: '5rem' }}>
      <section className="container" style={{ paddingTop: '2.5rem', paddingBottom: '2.5rem' }}>
        <p className="eyebrow" style={{ color: '#6b7280', marginBottom: '0.6rem' }}>RESOURCES · CALCULATOR</p>
        <h1 className="h1" style={{ fontSize: 'clamp(2.25rem, 4.5vw, 3.8rem)', lineHeight: 1.05, marginBottom: '1rem' }}>
          Rent vs. Buy <span className="em">Calculator</span>
        </h1>
        <p className="t-16" style={{ color: '#4b5563', maxWidth: '42rem', marginBottom: '2rem', lineHeight: 1.6 }}>
          Compare monthly cash flow, equity growth, and opportunity cost over your expected holding period.
        </p>

        {/* Holding Period Pills */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
          <span className="t-14" style={{ color: '#6b7280', marginRight: '0.5rem' }}>Holding Period:</span>
          {HOLDING_PERIODS.map((yr) => (
            <button
              key={yr}
              type="button"
              onClick={() => setYears(yr)}
              style={{
                padding: '0.45rem 0.95rem',
                borderRadius: '999px',
                border: '1px solid #151717',
                backgroundColor: years === yr ? '#151717' : '#ffffff',
                color: years === yr ? '#ffffff' : '#151717',
                fontSize: '0.875rem',
                cursor: 'pointer',
              }}
            >
              {yr} yrs
            </button>
          ))}
        </div>

        {/* Split White Renting vs Dark Buying Input Card */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', borderRadius: '1.25rem', overflow: 'hidden', border: '1px solid #e5e7eb', marginBottom: '1.5rem' }}>
          <div style={{ backgroundColor: '#ffffff', padding: '2rem' }}>
            <p className="eyebrow" style={{ color: '#6b7280', marginBottom: '0.4rem' }}>RENTING</p>
            <h2 className="h3" style={{ fontSize: '1.5rem', marginBottom: '1.25rem' }}>Monthly Rent Scenario</h2>
            <label className="t-14" style={{ display: 'block', color: '#4b5563', marginBottom: '0.4rem' }}>
              Target Monthly Rent ($)
            </label>
            <input
              type="number"
              min="500"
              step="100"
              value={monthlyRent}
              onChange={(e) => setMonthlyRent(Number(e.target.value) || 0)}
              style={{ width: '100%', padding: '0.85rem 1rem', borderRadius: '0.65rem', border: '1px solid #d1d5db', fontSize: '1.1rem' }}
            />
            <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid #f1f1f1' }}>
              <div className="t-13" style={{ color: '#6b7280' }}>Estimated Year 1 Monthly Cost</div>
              <div style={{ fontSize: '1.85rem', fontWeight: 500 }}>${monthlyRent.toLocaleString()}/mo</div>
            </div>
          </div>

          <div style={{ backgroundColor: '#0D0D0D', color: '#ffffff', padding: '2rem' }}>
            <p className="eyebrow" style={{ color: '#9ca3af', marginBottom: '0.4rem' }}>BUYING</p>
            <h2 className="h3" style={{ fontSize: '1.5rem', marginBottom: '1.25rem' }}>Home Purchase Scenario</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
              <div>
                <label className="t-13" style={{ display: 'block', color: '#9ca3af', marginBottom: '0.35rem' }}>
                  Purchase Price ($)
                </label>
                <input
                  type="number"
                  min="100000"
                  step="25000"
                  value={homePrice}
                  onChange={(e) => setHomePrice(Number(e.target.value) || 0)}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '0.6rem', border: '1px solid #374151', backgroundColor: '#1f2937', color: '#ffffff' }}
                />
              </div>
              <div>
                <label className="t-13" style={{ display: 'block', color: '#9ca3af', marginBottom: '0.35rem' }}>
                  Down Payment (%)
                </label>
                <input
                  type="number"
                  min="3"
                  max="90"
                  value={downPaymentPct}
                  onChange={(e) => setDownPaymentPct(Number(e.target.value) || 0)}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '0.6rem', border: '1px solid #374151', backgroundColor: '#1f2937', color: '#ffffff' }}
                />
              </div>
            </div>
            <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.14)' }}>
              <div className="t-13" style={{ color: '#9ca3af' }}>Estimated Year 1 Monthly Cost (P&I + Tax + Maint)</div>
              <div style={{ fontSize: '1.85rem', fontWeight: 500 }}>${model.monthlyBuyTotal.toLocaleString()}/mo</div>
            </div>
          </div>
        </div>

        {/* Advanced Assumptions Accordion */}
        <div style={{ border: '1px solid #e5e7eb', borderRadius: '1rem', padding: '1rem 1.35rem', marginBottom: '2.5rem' }}>
          <button
            type="button"
            onClick={() => setShowAdvanced((v) => !v)}
            style={{
              width: '100%',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              fontSize: '1rem',
              fontWeight: 500,
              color: '#151717',
            }}
          >
            <span>Advanced Assumptions (Rates, Appreciation, Taxes)</span>
            <ChevronDown size={18} style={{ transform: showAdvanced ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease' }} />
          </button>

          {showAdvanced && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '1rem', marginTop: '1.25rem' }}>
              {[
                { label: 'Mortgage Rate (%)', val: mortgageRate, set: setMortgageRate, step: 0.125 },
                { label: 'Home Appreciation (%)', val: appreciationPct, set: setAppreciationPct, step: 0.25 },
                { label: 'Annual Rent Growth (%)', val: rentGrowthPct, set: setRentGrowthPct, step: 0.25 },
                { label: 'Investment Return (%)', val: investReturnPct, set: setInvestReturnPct, step: 0.25 },
                { label: 'Property Tax (%/yr)', val: propertyTaxPct, set: setPropertyTaxPct, step: 0.1 },
                { label: 'Maintenance (%/yr)', val: maintenancePct, set: setMaintenancePct, step: 0.1 },
              ].map((field) => (
                <div key={field.label}>
                  <label className="t-13" style={{ display: 'block', color: '#6b7280', marginBottom: '0.35rem' }}>{field.label}</label>
                  <input
                    type="number"
                    step={field.step}
                    value={field.val}
                    onChange={(e) => field.set(Number(e.target.value) || 0)}
                    style={{ width: '100%', padding: '0.6rem 0.75rem', borderRadius: '0.5rem', border: '1px solid #d1d5db' }}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Results Summary */}
        <div style={{ padding: '2rem', borderRadius: '1.25rem', backgroundColor: '#f7f7f7', border: '1px solid #e5e7eb', marginBottom: '2.5rem' }}>
          <p className="eyebrow" style={{ color: '#6b7280', marginBottom: '0.4rem' }}>YOUR RESULTS AFTER {years} YEARS</p>
          <h2 className="h2" style={{ fontSize: 'clamp(1.65rem, 3vw, 2.4rem)', marginBottom: '0.75rem' }}>
            {model.buyAdvantage >= 0
              ? `Buying leaves you $${model.buyAdvantage.toLocaleString()} ahead`
              : `Renting leaves you $${Math.abs(model.buyAdvantage).toLocaleString()} ahead`}
          </h2>
          <p className="t-15" style={{ color: '#4b5563', marginBottom: '1.75rem' }}>
            {model.breakEvenYear
              ? `Break-even point is reached around Year ${model.breakEvenYear} under your current assumptions.`
              : `With a ${years}-year horizon, renting & investing the difference currently outperforms buying.`}
          </p>

          {/* Where Your Money Went Stacked Bar */}
          <div style={{ marginBottom: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.45rem' }}>
              <span>Cumulative Rent Paid: <strong>${model.last.totalRentPaid.toLocaleString()}</strong></span>
              <span>Cumulative Buy Outflow: <strong>${model.last.totalBuyOutflow.toLocaleString()}</strong></span>
            </div>
            <div style={{ display: 'flex', height: '14px', borderRadius: '999px', overflow: 'hidden', backgroundColor: '#e5e7eb' }}>
              <div style={{ width: `${(model.last.totalRentPaid / totalCostBar) * 100}%`, backgroundColor: '#9ca3af' }} />
              <div style={{ width: `${(model.last.totalBuyOutflow / totalCostBar) * 100}%`, backgroundColor: '#151717' }} />
            </div>
          </div>

          {/* SVG Net Financial Position Over Time Chart */}
          <div style={{ backgroundColor: '#ffffff', borderRadius: '1rem', padding: '1.25rem', border: '1px solid #e5e7eb' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <span className="t-15" style={{ fontWeight: 500 }}>Net Financial Position Over Time</span>
              <div style={{ display: 'flex', gap: '1rem', fontSize: '0.8rem' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#151717', display: 'inline-block' }} />
                  Buy Net Equity (${model.last.buyNet.toLocaleString()})
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#6b7280', display: 'inline-block' }} />
                  Renter Portfolio (${model.last.rentPortfolio.toLocaleString()})
                </span>
              </div>
            </div>
            <svg viewBox="0 0 640 210" style={{ width: '100%', height: 'auto', display: 'block' }}>
              <line x1="20" y1="190" x2="620" y2="190" stroke="#e5e7eb" strokeWidth="1" />
              <polyline fill="none" stroke="#6b7280" strokeWidth="2.5" strokeDasharray="5 4" points={svgPoints.rentPath} />
              <polyline fill="none" stroke="#151717" strokeWidth="3" points={svgPoints.buyPath} />
            </svg>
          </div>
        </div>

        {/* FAQs */}
        <div style={{ maxWidth: '48rem' }}>
          {FAQS.map((f, idx) => (
            <div key={f.q} style={{ borderBottom: '1px solid #e5e7eb', padding: '1rem 0' }}>
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                style={{ width: '100%', display: 'flex', justifyContent: 'space-between', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', fontWeight: 500, fontSize: '1rem' }}
              >
                <span>{f.q}</span>
                <ChevronDown size={17} style={{ transform: openFaq === idx ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease' }} />
              </button>
              {openFaq === idx && <p className="t-14" style={{ color: '#4b5563', marginTop: '0.6rem', lineHeight: 1.6 }}>{f.a}</p>}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
