import { useState } from "react";

import { investmentDetails } from "../data/investments";

function getRiskClass(risk) {
  if (risk === "Low") {
    return "risk-low";
  }

  if (risk === "Moderate") {
    return "risk-moderate";
  }

  if (risk === "Moderate to High") {
    return "risk-moderate-high";
  }

  if (risk === "High") {
    return "risk-high";
  }

  return "";
}

const investmentCards = [
  {
    name: "Fixed Deposit",
    icon: "🏦",
    description:
      "Stable returns with relatively low risk.",
    rate: "6.5%",
    rateLabel: "Illustrative annual return"
  },
  {
    name: "Recurring Deposit",
    icon: "💰",
    description:
      "Build your savings with regular monthly deposits.",
    rate: "6.5%",
    rateLabel: "Illustrative annual return"
  },
  {
    name: "Mutual Funds",
    icon: "📈",
    description:
      "Diversified investments with market-linked returns.",
    rate: "10%",
    rateLabel: "Illustrative return"
  },
  {
    name: "Stocks",
    icon: "📊",
    description:
      "Market-linked investments with higher volatility.",
    rate: "Variable",
    rateLabel: "Market dependent"
  },
  {
    name: "Gold",
    icon: "🪙",
    description:
      "A traditional asset that can diversify a portfolio.",
    rate: "Variable",
    rateLabel: "Market dependent"
  },
  {
    name: "Savings Account",
    icon: "🏛️",
    description:
      "Keep your money accessible while earning interest.",
    rate: "3%",
    rateLabel: "Illustrative rate"
  }
];

function InvestmentsSection() {
  const [selectedInvestment, setSelectedInvestment] =
    useState(null);

  const detail = selectedInvestment
    ? investmentDetails[selectedInvestment]
    : null;

  return (
    <section
      className="investments-section"
      id="investments"
    >
      {/* =========================
          SECTION HEADING
      ========================= */}

      <div className="section-heading">
        <p className="eyebrow">
          INVESTMENTS
        </p>

        <h2>
          Explore where your money could go.
        </h2>

        <p className="section-description">
          Compare different investment options and
          understand their potential returns and risk.
        </p>
      </div>

      {/* =========================
          INVESTMENT GRID
      ========================= */}

      <div className="investment-grid">

        {selectedInvestment && detail ? (

          /* =========================
             INVESTMENT DETAIL
          ========================= */

          <div className="investment-detail">

            {/* TOP ICON */}

            <div className="investment-detail-icon">
              {
                investmentCards.find(
                  (item) =>
                    item.name === selectedInvestment
                )?.icon
              }
            </div>

            {/* TITLE */}

            <div className="investment-detail-heading">
              <p className="investment-detail-eyebrow">
                INVESTMENT DETAILS
              </p>

              <h2>
                {selectedInvestment}
              </h2>

              <p className="investment-detail-description">
                {detail.description}
              </p>
            </div>

            {/* INFORMATION CARDS */}

            <div className="detail-info">

              {/* RISK */}

              <div className="detail-info-card">
                <span>
                  Risk
                </span>

                <strong
                  className={getRiskClass(
                    detail.risk
                  )}
                >
                  {detail.risk}
                </strong>
              </div>

              {/* EXPECTED RETURN */}

              <div className="detail-info-card">
                <span>
                  Expected Return
                </span>

                <strong>
                  {detail.return}
                </strong>
              </div>

              {/* LIQUIDITY */}

              <div className="detail-info-card">
                <span>
                  Liquidity
                </span>

                <strong>
                  {detail.liquidity}
                </strong>
              </div>

              {/* MINIMUM INVESTMENT */}

              <div className="detail-info-card">
                <span>
                  Minimum Investment
                </span>

                <strong>
                  {detail.minimum}
                </strong>
              </div>

              {/* SUITABLE FOR */}

              <div className="detail-info-card">
                <span>
                  Suitable For
                </span>

                <strong>
                  {detail.suitable}
                </strong>
              </div>

            </div>

            {/* IMPORTANT INFORMATION */}

            <div className="detail-note">

              <div className="detail-note-title">
                ⚠ Important Information
              </div>

              <p>
                {detail.note}
              </p>

            </div>

            {/* SINGLE CLOSE BUTTON */}

            <button
              className="detail-close-btn"
              onClick={() =>
                setSelectedInvestment(null)
              }
            >
              Close
            </button>

          </div>

        ) : (

          /* =========================
             INVESTMENT CARDS
          ========================= */

          investmentCards.map((investment) => (

            <div
              className="investment-card"
              key={investment.name}
            >

              <div className="investment-icon">
                {investment.icon}
              </div>

              <h3>
                {investment.name}
              </h3>

              <p>
                {investment.description}
              </p>

              <div className="investment-rate">
                {investment.rate}
              </div>

              <span>
                {investment.rateLabel}
              </span>

              <button
                onClick={() =>
                  setSelectedInvestment(
                    investment.name
                  )
                }
              >
                Explore →
              </button>

            </div>

          ))

        )}

      </div>
    </section>
  );
}

export default InvestmentsSection;