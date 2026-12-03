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


function formatCurrency(
  value,
  decimals = 2
) {
  return Number(value || 0).toLocaleString(
    "en-IN",
    {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }
  );
}


function InvestmentComparison({
  comparisonResults,
  investmentType
}) {
  if (
    !comparisonResults ||
    comparisonResults.length === 0
  ) {
    return null;
  }


  return (
    <div className="investment-comparison-card">

      {/* =========================
          HEADER
      ========================= */}

      <div className="investment-comparison-heading">

        <div className="investment-comparison-eyebrow">
          INVESTMENT COMPARISON
        </div>

        <h3>
          Compare your options.
        </h3>

        <p>
          See how the same investment input
          performs across different investment
          types.
        </p>

      </div>


      {/* =========================
          TABLE
      ========================= */}

      <div className="comparison-table-wrapper">

        <table className="comparison-table">

          <thead>

            <tr>

              <th>
                Investment
              </th>

              <th>
                Rate
              </th>

              <th>
                Risk
              </th>

              <th>
                Estimated Value
              </th>

              <th>
                Estimated Profit
              </th>

            </tr>

          </thead>


          <tbody>

            {comparisonResults.map(
              (item) => {

                const isSelected =
                  item.type === investmentType;

                return (
                  <tr
                    key={item.type}
                    className={
                      isSelected
                        ? "comparison-selected-row"
                        : ""
                    }
                  >

                    {/* INVESTMENT */}

                    <td className="comparison-investment">

                      <div className="comparison-investment-name">
                        {item.type}
                      </div>

                      {isSelected && (
                        <span className="comparison-selected">
                          SELECTED
                        </span>
                      )}

                    </td>


                    {/* RATE */}

                    <td className="comparison-value">
                      {item.rate}%
                    </td>


                    {/* RISK */}

                    <td>

                      <span
                        className={`comparison-risk ${getRiskClass(
                          item.risk
                        )}`}
                      >
                        {item.risk}
                      </span>

                    </td>


                    {/* ESTIMATED VALUE */}

                    <td className="comparison-value">
                      ₹
                      {formatCurrency(
                        item.futureValue
                      )}
                    </td>


                    {/* PROFIT */}

                    <td className="comparison-profit">
                      ₹
                      {formatCurrency(
                        item.interestEarned
                      )}
                    </td>

                  </tr>
                );
              }
            )}

          </tbody>

        </table>

      </div>


      {/* =========================
          IMPORTANT NOTE
      ========================= */}

      <div className="comparison-note">

        <strong>
          ⚠ Important Information
        </strong>

        <p>
          Mutual Funds, Stocks and Gold use
          illustrative return assumptions.
          Their actual returns can be higher
          or lower and are not guaranteed.
        </p>

        <p>
          Recurring Deposit uses the entered
          amount as the monthly investment,
          while the other options use it as a
          lump-sum investment.
        </p>

      </div>

    </div>
  );
}

export default InvestmentComparison;