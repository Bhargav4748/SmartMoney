function SmartInsight({
  result,
  years,
  investmentType,
  currentInvestment,
  rate
}) {
  if (!result) {
    return null;
  }

  const formatCurrency = (
    value,
    decimals = 2
  ) => {
    return Number(value || 0).toLocaleString(
      "en-IN",
      {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
      }
    );
  };


  const messages = {
    "Fixed Deposit":
      "Fixed Deposits generally provide predictable returns with relatively lower risk. Your result is based on the selected bank, tenure, and interest rate.",

    "Recurring Deposit":
      "Recurring Deposits are designed for regular savings. You contribute periodically and earn interest over the selected tenure.",

    "Mutual Funds":
      "Mutual Funds are market-linked investments. The estimated return is illustrative, so actual returns can be higher or lower.",

    Stocks:
      "Stocks are market-linked investments and their value can fluctuate significantly. The estimated return shown here is only an illustration.",

    Gold:
      "Gold can help diversify an investment portfolio, but its value can fluctuate depending on market conditions.",

    "Savings Account":
      "A Savings Account provides high liquidity and easy access to your money while earning interest on the balance."
  };


  const message =
    messages[investmentType] ||
    "This simulation provides an estimate based on the information you entered.";


  const isMarketLinked =
    investmentType === "Stocks" ||
    investmentType === "Mutual Funds" ||
    investmentType === "Gold";


  return (
    <div className="smart-insight">

      {/* =========================
          HEADER
      ========================= */}

      <div className="smart-insight-top">

        <span className="smart-insight-label">
          SMARTMONEY ESTIMATE
        </span>

        <span
          className={`smart-insight-risk risk-${String(
            currentInvestment?.risk || ""
          )
            .toLowerCase()
            .replace(/\s+/g, "-")}`}
        >
          {currentInvestment?.risk || "Unknown"} Risk
        </span>

      </div>


      {/* =========================
          TOTAL RECEIVED
      ========================= */}

      <div className="estimate-total">

        <span>
          Total You Receive
        </span>

        <strong>
          ₹{formatCurrency(
            result.futureValue
          )}
        </strong>

      </div>


      {/* =========================
          MAIN DETAILS
      ========================= */}

      <div className="estimate-details">

        <div className="estimate-detail-row">

          <span>
            You Invest
          </span>

          <strong>
            ₹{formatCurrency(
              result.investedAmount,
              0
            )}
          </strong>

        </div>


        <div className="estimate-detail-row">

          <span>
            Estimated Profit
          </span>

          <strong className="estimate-profit">
            ₹{formatCurrency(
              result.interestEarned
            )}
          </strong>

        </div>


        <div className="estimate-detail-row">

          <span>
            {isMarketLinked
              ? "Illustrative Return"
              : "Interest Rate"}
          </span>

          <strong>
            {Number(rate || 0)}%
          </strong>

        </div>


        <div className="estimate-detail-row">

          <span>
            Risk
          </span>

          <strong
            className={
              `estimate-risk ${String(
                currentInvestment?.risk || ""
              )
                .toLowerCase()
                .replace(/\s+/g, "-")}`
            }
          >
            {currentInvestment?.risk || "—"}
          </strong>

        </div>


        <div className="estimate-detail-row">

          <span>
            Time Period
          </span>

          <strong>
            {years} Year
            {Number(years) > 1 ? "s" : ""}
          </strong>

        </div>


        <div className="estimate-detail-row">

          <span>
            Investment Type
          </span>

          <strong>
            {investmentType}
          </strong>

        </div>

      </div>


      {/* =========================
          WHY THIS RESULT
      ========================= */}

      <div className="estimate-explanation">

        <div className="estimate-section-title">
          WHY THIS RESULT?
        </div>

        <p>
          {message}
        </p>

      </div>


      {/* =========================
          IMPORTANT INFORMATION
      ========================= */}

      <div className="estimate-caution">

        <div className="estimate-caution-title">
          ⚠ Important Information
        </div>

        <p>
          {isMarketLinked
            ? "Market-linked returns are illustrative and are not guaranteed. Actual performance may be higher or lower than this estimate."
            : "This calculation is an estimate based on the selected interest rate and investment period. Actual returns may vary depending on the product and provider."}
        </p>

      </div>

    </div>
  );
}

export default SmartInsight;